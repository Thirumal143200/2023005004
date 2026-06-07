/**
 * @module routes/schedulerRoutes
 * @description Defines the API routes for the Vehicle Maintenance Scheduler.
 */

const express = require("express");
const router  = express.Router();

const { getSchedule } = require("../controllers/schedulerController");

/**
 * GET /api/schedule
 * Returns the optimal maintenance schedule per depot using 0/1 Knapsack.
 */
router.get("/schedule", getSchedule);

module.exports = router;
