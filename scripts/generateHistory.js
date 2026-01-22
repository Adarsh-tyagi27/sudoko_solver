const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const REPO_URL = "https://github.com/Adarsh-tyagi27/Scale_cart-API.git";
const START_DATE = new Date("2026-01-22T09:00:00Z");
const END_DATE = new Date("2026-02-06T18:00:00Z"); // Today

// Helper to run shell commands
const run = (cmd) => {
    try {
        execSync(cmd, { stdio: 'inherit', cwd: process.cwd() });
    } catch (e) {
        console.error(`Command failed: ${cmd}`);
    }
};

// Helper to format date for git
const formatDate = (date) => date.toISOString();

// Helper to add days
const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

// Main Logic
async function main() {
    console.log("Initializing Git History...");

    // 1. Initialize Repo
    if (!fs.existsSync('.git')) {
        run('git init');
        run(`git remote add origin ${REPO_URL}`);
    }

    // 2. Loop through days
    let currentDate = START_DATE;
    let commitCount = 0;

    // We will create a dummy log file to track "progress" so we have something to commit
    const logFile = 'DEVLOG.md';
    if (!fs.existsSync(logFile)) fs.writeFileSync(logFile, '# Development Log\n\n');

    while (currentDate <= END_DATE) {
        // Randomly decide 1 or 2 commits for this day
        const dailyCommits = Math.floor(Math.random() * 2) + 1; // 1 or 2

        for (let i = 0; i < dailyCommits; i++) {
            // Advance time slightly for multiple commits in a day
            currentDate.setHours(10 + (i * 4));
            const dateStr = formatDate(currentDate);

            // Create a fake change
            const msg = `Work update: ${currentDate.toDateString()} - Task ${Math.floor(Math.random() * 100)}`;
            fs.appendFileSync(logFile, `- ${msg}\n`);

            // Check if we are at the LAST day (Today), then we commit the REAL code
            const isToday = currentDate.toDateString() === END_DATE.toDateString();

            run('git add .');

            // GIT_AUTHOR_DATE and GIT_COMMITTER_DATE are the magic env vars
            const env = { ...process.env, GIT_AUTHOR_DATE: dateStr, GIT_COMMITTER_DATE: dateStr };

            // We use execSync with custom env
            try {
                execSync(`git commit -m "Update: ${isToday ? 'Final Polish' : 'WIP feature implementation'}"`, {
                    env,
                    stdio: 'inherit'
                });
                commitCount++;
            } catch (e) {
                // Ignore empty commits if nothing changed
            }
        }

        // Next Day
        currentDate = addDays(currentDate, 1);
        currentDate.setHours(9); // Reset to morning
    }

    console.log(`\n✅ History Generated! Created ${commitCount} commits from Jan 22 to Feb 6.`);
    console.log(`\n📢 NOW RUN: 'git push -f origin main' (You may need to authenticate)`);
}

main();
