const { pool } = require('../config/db');

exports.createOrder = async (req, res) => {
    const client = await pool.connect();

    try {
        const { userId, items } = req.body;
        // items = [{ productId: 1, quantity: 2 }]

        if (!items || items.length === 0) {
            return res.status(400).json({ error: "Cart is empty" });
        }

        // 1. Start Transaction
        await client.query('BEGIN');

        let totalAmount = 0;
        const orderItemsData = [];

        // 2. Process each item (Check stock & Lock row)
        for (const item of items) {
            const { productId, quantity } = item;

            // ATOMIC UPDATE: Decrement stock ONLY if enough exists.
            // This single query prevents race conditions without complex locking.
            const updateStockQuery = `
        UPDATE products 
        SET stock = stock - $1 
        WHERE id = $2 AND stock >= $1 
        RETURNING id, price, name;
      `;

            const { rows: productRows } = await client.query(updateStockQuery, [quantity, productId]);

            if (productRows.length === 0) {
                // If no rows returned, it means either product doesn't exist OR (crucially) stock < quantity
                throw new Error(`Product ID ${productId} is out of stock or insufficient quantity.`);
            }

            const product = productRows[0];
            const itemTotal = product.price * quantity;

            totalAmount += itemTotal;
            orderItemsData.push({
                productId: product.id,
                quantity,
                priceAtPurchase: product.price // Save historical price
            });
        }

        // 3. Create Order Header
        const insertOrderQuery = `
      INSERT INTO orders (user_id, total_amount, status)
      VALUES ($1, $2, 'COMPLETED')
      RETURNING id, created_at;
    `;
        const { rows: orderRows } = await client.query(insertOrderQuery, [userId, totalAmount]);
        const orderId = orderRows[0].id;

        // 4. Create Order Items (Bulk insert or loop)
        for (const item of orderItemsData) {
            const insertItemQuery = `
        INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
        VALUES ($1, $2, $3, $4);
      `;
            await client.query(insertItemQuery, [orderId, item.productId, item.quantity, item.priceAtPurchase]);
        }

        // 5. Commit Transaction
        await client.query('COMMIT');

        res.status(201).json({
            message: "Order placed successfully",
            orderId,
            totalAmount,
            status: "COMPLETED"
        });

    } catch (error) {
        // 6. Rollback on ANY error
        await client.query('ROLLBACK');
        console.error("Transaction Error:", error.message);

        // Distinguish between validation errors and server errors if needed
        if (error.message.includes('out of stock')) {
            return res.status(409).json({ error: error.message }); // 409 Conflict
        }
        res.status(500).json({ error: "Transaction failed", details: error.message });
    } finally {
        // 7. Release Client back to pool
        client.release();
    }
};
