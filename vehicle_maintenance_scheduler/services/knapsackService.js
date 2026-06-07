/**
 * @module services/knapsackService
 * @description Implements the 0/1 Knapsack algorithm using Dynamic Programming.
 *              No external libraries are used - pure algorithmic solution.
 *
 * Problem Mapping:
 *   - Items    = Vehicle maintenance tasks
 *   - Weight   = Task Duration (hours)
 *   - Value    = Task Impact (priority score)
 *   - Capacity = Depot MechanicHours (total available hours)
 *
 * Goal: Maximize total Impact without exceeding MechanicHours.
 */

/**
 * Solves the 0/1 Knapsack problem using bottom-up Dynamic Programming.
 *
 * @param {Array<{TaskID: string, Duration: number, Impact: number}>} tasks - Available maintenance tasks
 * @param {number} capacity - Maximum mechanic hours available at the depot
 * @returns {{ maxImpact: number, selectedTasks: Array }} Optimal solution
 *
 * Time Complexity:  O(n * capacity)
 * Space Complexity: O(n * capacity)
 */
function solveKnapsack(tasks, capacity) {
    const n = tasks.length;
    const cap = Math.floor(Number(capacity)) || 0;

    // dp[i][w] = maximum impact using first i tasks with capacity w
    const dp = Array(n + 1)
        .fill(null)
        .map(() => Array(cap + 1).fill(0));

    // Build the DP table bottom-up
    for (let i = 1; i <= n; i++) {
        const duration = Math.floor(Number(tasks[i - 1].Duration)) || 0;
        const impact = Number(tasks[i - 1].Impact) || 0;

        for (let w = 0; w <= cap; w++) {
            if (duration > 0 && duration <= w) {
                // Choose the maximum of: including or excluding the current task
                dp[i][w] = Math.max(
                    impact + dp[i - 1][w - duration],  // Include task i
                    dp[i - 1][w]                        // Exclude task i
                );
            } else {
                // Task does not fit, carry forward the previous best
                dp[i][w] = dp[i - 1][w];
            }
        }
    }

    // Backtrack to identify which tasks were selected
    const selectedTasks = [];
    let w = cap;

    for (let i = n; i > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            selectedTasks.push(tasks[i - 1]);
            w -= Math.floor(Number(tasks[i - 1].Duration)) || 0;
        }
    }

    return {
        maxImpact: dp[n][cap],
        selectedTasks
    };
}

module.exports = solveKnapsack;
