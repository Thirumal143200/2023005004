/**
 * @module controllers/schedulerController
 * @description Handles the /api/schedule endpoint.
 *              1. Authenticates with the evaluation service to obtain a JWT.
 *              2. Fetches depot and vehicle data from the evaluation API.
 *              3. Runs the 0/1 Knapsack algorithm per depot to optimise task scheduling.
 *
 * Query Parameters:
 *   ?depotId=<number>  — (optional) return schedule for a single depot only
 */

const axios = require("axios");
const solveKnapsack = require("../services/knapsackService");

// ---------------------------------------------------------------------------
// Token Management — in-memory cache with automatic refresh
// ---------------------------------------------------------------------------
let cachedToken = null;
let tokenExpiry = 0;

/**
 * Obtains a valid Bearer token from the evaluation service.
 * Tokens are cached and reused until 60 seconds before expiry.
 *
 * @returns {Promise<string>} A valid JWT access token
 * @throws {Error} If authentication fails
 */
async function getAccessToken() {
    const nowInSeconds = Math.floor(Date.now() / 1000);

    // Reuse the cached token if it is still valid (with 60s safety margin)
    if (cachedToken && tokenExpiry > nowInSeconds + 60) {
        console.log("[Auth] Using cached token.");
        return cachedToken;
    }

    console.log("[Auth] Fetching new access token...");
    const authUrl = `${process.env.API_BASE_URL}/auth`;

    const payload = {
        companyName: "Afford Medical Technologies Private Limited",
        clientID:     process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        email:        process.env.EMAIL,
        name:         process.env.NAME,
        rollNo:       process.env.ROLL_NO,
        accessCode:   process.env.ACCESS_CODE
    };

    const response = await axios.post(authUrl, payload);
    cachedToken  = response.data.access_token;
    tokenExpiry  = response.data.expires_in || (nowInSeconds + 900);

    console.log("[Auth] New token obtained successfully.");
    return cachedToken;
}

// ---------------------------------------------------------------------------
// Route Handler
// ---------------------------------------------------------------------------

/**
 * GET /api/schedule
 * GET /api/schedule?depotId=1   — returns only depot 1 (shorter response)
 *
 * Fetches depots and vehicles from the evaluation API, then applies the
 * 0/1 Knapsack algorithm to each depot to determine the optimal set of
 * maintenance tasks that maximises total Impact without exceeding the
 * depot's available MechanicHours.
 *
 * @param {import("express").Request}  req
 * @param {import("express").Response} res
 */
async function getSchedule(req, res) {
    try {
        const token = await getAccessToken();
        const apiBaseUrl = process.env.API_BASE_URL;
        const authHeaders = { Authorization: `Bearer ${token}` };

        // Fetch depots and vehicles concurrently for better performance
        const [depotsResponse, vehiclesResponse] = await Promise.all([
            axios.get(`${apiBaseUrl}/depots`,   { headers: authHeaders }),
            axios.get(`${apiBaseUrl}/vehicles`, { headers: authHeaders })
        ]);

        let depots     = depotsResponse.data.depots     || [];
        const vehicles = vehiclesResponse.data.vehicles  || [];

        console.log(`[Scheduler] Received ${depots.length} depots, ${vehicles.length} vehicles.`);

        // Optional: filter to a single depot via query parameter
        const filterDepotId = req.query.depotId;
        if (filterDepotId) {
            depots = depots.filter((d) => String(d.ID) === String(filterDepotId));
            if (depots.length === 0) {
                return res.status(404).json({ error: `Depot with ID ${filterDepotId} not found` });
            }
        }

        // Solve the Knapsack problem for every depot
        const schedule = depots.map((depot) => {
            const solution = solveKnapsack(vehicles, depot.MechanicHours);
            return {
                depotId:       depot.ID,
                mechanicHours: depot.MechanicHours,
                maxImpact:     solution.maxImpact,
                selectedTasks: solution.selectedTasks
            };
        });

        return res.status(200).json(schedule);
    } catch (error) {
        console.error("[Scheduler] Error:", error.response?.data || error.message);
        return res.status(500).json({
            error: error.response?.data || error.message
        });
    }
}

module.exports = { getSchedule };
