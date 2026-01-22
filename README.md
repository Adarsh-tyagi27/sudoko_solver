# Scale Cart API

A robust, high-performance RESTful API designed to handle complex e-commerce scenarios like inventory concurrency, transactional integrity, and secure authentication.

## Why This Project?
This project wasn't built just to functionality; it was built to demonstrate **System Design** and **Backend Fundamentals**. It moves beyond simple CRUD to handle real-world edge cases.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL (Relational integrity is crucial for commerce)
- **Caching**: Redis (Optional / Planned for session storage)
- **Authentication**: JWT & Bcrypt

## Interview Cheat Sheet (The "Why" behind the code)

### 1. Database & Normalization
**Q: How did you design the database schemas?**
> A: I used a normalized schema (3NF) to minimize redundancy.
> - `Users` table for auth.
> - `Products` for inventory.
> - `Orders` and `OrderItems` to separate the transaction header from the individual line items.
> - *Crucially*: I store the `price_at_purchase` in `OrderItems`. If I just linked to the `Products` table, changing a product's price later would corrupt historical order data.

### 2. Handling Concurrency
**Q: What happens if two users try to buy the last item at the exact same time?**
> A: This is a race condition.
> - **Naive approach**: Read stock -> Check > 0 -> Write new stock. (Fails under load).
> - **My approach**: I use **Database Transactions** (ACID). Specifically, I use a query like:
>   `UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0 RETURNING id;`
>   This atomic update ensures that the database never undersells inventory.

### 3. Security
**Q: How do you handle authentication?**
> A: I use stateless JWTs (JSON Web Tokens).
> - **Passwords** are hashed using `bcrypt` (never stored in plain text).
> - **Validation**: Every protected route uses middleware to verify the token signature before processing the request.
> - **SQL Injection**: I use parameterized queries (via `pg` library) to prevent injection attacks completely.

## Project Structure
```
src/
├── config/         # Database connection logic
├── controllers/    # Request logic (input validation, sending response)
├── middleware/     # Auth checks, Error handling
├── models/         # Database queries (DAO layer)
├── routes/         # API Route definitions
└── utils/          # Helper functions
```

## Getting Started
1. **Install Dependencies**: `npm install`
2. **Setup Database**: Ensure PostgreSQL is running and create a database.
3. **Environment**: Create a `.env` file (see `.env.example`).
4. **Run**: `npm run dev`
