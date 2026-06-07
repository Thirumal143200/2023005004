/**
 * @file server.js
 * @description Entry point for the Vehicle Maintenance Scheduler microservice.
 *
 * This service exposes a REST API that:
 *   1. Authenticates with the Afford evaluation server.
 *   2. Fetches depot and vehicle maintenance data.
 *   3. Uses a 0/1 Knapsack algorithm to schedule optimal tasks per depot.
 */

require("dotenv").config();
const express = require("express");

const requestLogger   = require("./middleware/requestLogger");
const schedulerRoutes = require("./routes/schedulerRoutes");

const app  = express();
const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------
app.use(requestLogger);   // Log every incoming request
app.use(express.json());  // Parse JSON request bodies

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.use("/api", schedulerRoutes);

// Health-check endpoint
app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", uptime: process.uptime() });
});

// ---------------------------------------------------------------------------
// Start Server
// ---------------------------------------------------------------------------
app.listen(PORT, () => {
    console.log(`[Server] Vehicle Maintenance Scheduler running on http://localhost:${PORT}`);
    console.log(`[Server] Try:  GET http://localhost:${PORT}/api/schedule`);
});
