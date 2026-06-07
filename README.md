# Afford Campus Placement Assessment — Backend Track

**Name:** Thirumala Reddy  
**Roll No:** 2023005004  
**Email:** thiruma4599@gmail.com

---

## 📋 Table of Contents

- [Problem 1: Vehicle Maintenance Scheduler](#problem-1-vehicle-maintenance-scheduler)
- [Problem 2: Notification System Design](#problem-2-notification-system-design)
- [Problem 3: Logging Middleware](#problem-3-logging-middleware)

---

## Problem 1: Vehicle Maintenance Scheduler

A **Node.js + Express** microservice that optimally schedules vehicle maintenance tasks across multiple depots using the **0/1 Knapsack algorithm**.

### 🏗️ Architecture

```
vehicle_maintenance_scheduler/
├── server.js                       # Express entry point
├── controllers/
│   └── schedulerController.js      # Auth + data fetch + scheduling logic
├── services/
│   └── knapsackService.js          # 0/1 Knapsack (pure DP, no external libs)
├── routes/
│   └── schedulerRoutes.js          # API route definitions
├── middleware/
│   └── requestLogger.js            # HTTP request logging middleware
├── .env                            # Environment variables (not committed)
├── package.json
└── package-lock.json
```

### 🧠 Algorithm: 0/1 Knapsack (Dynamic Programming)

The core scheduling logic uses the classic **0/1 Knapsack** algorithm — implemented from scratch with **no external algorithm libraries**.

| Knapsack Concept | Problem Mapping            |
|------------------|----------------------------|
| **Items**        | Vehicle maintenance tasks  |
| **Weight**       | Task `Duration` (hours)    |
| **Value**        | Task `Impact` (priority)   |
| **Capacity**     | Depot `MechanicHours`      |

**Goal:** Maximize total **Impact** without exceeding available **MechanicHours** per depot.

- **Time Complexity:** `O(n × capacity)`
- **Space Complexity:** `O(n × capacity)`
- Includes **backtracking** to identify the optimal selected tasks.

### 🔐 Authentication Flow

The evaluation server requires **JWT Bearer token** authentication. The service:

1. Sends a `POST` to `/auth` with credentials (`clientID`, `clientSecret`, `email`, `name`, `rollNo`, `accessCode`).
2. Receives a short-lived JWT `access_token`.
3. **Caches the token in memory** and auto-refreshes 60 seconds before expiry.
4. Attaches `Authorization: Bearer <token>` to all subsequent API calls.

### 🚀 How to Run

```bash
cd vehicle_maintenance_scheduler
npm install
npm start
```

The server starts on `http://localhost:3000`.

### 📡 API Endpoints

| Method | Endpoint                        | Description                                  |
|--------|---------------------------------|----------------------------------------------|
| `GET`  | `/api/schedule`                 | Returns optimal schedule for **all** depots  |
| `GET`  | `/api/schedule?depotId=1`       | Returns optimal schedule for **one** depot   |
| `GET`  | `/health`                       | Health check (returns uptime)                |

### 📦 Sample Response

**`GET /api/schedule?depotId=1`**

```json
[
  {
    "depotId": 1,
    "mechanicHours": 60,
    "maxImpact": 103,
    "selectedTasks": [
      { "TaskID": "8f2e9e64-...", "Duration": 2, "Impact": 3 },
      { "TaskID": "9c899aec-...", "Duration": 7, "Impact": 9 },
      { "TaskID": "e3a0889a-...", "Duration": 7, "Impact": 10 }
    ]
  }
]
```

### 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **HTTP Client:** Axios
- **Environment Config:** dotenv
- **Algorithm:** Custom 0/1 Knapsack (no external libraries)

### 📝 Environment Variables (`.env`)

```env
PORT=3000
CLIENT_ID=<your-client-id>
CLIENT_SECRET=<your-client-secret>
EMAIL=<your-email>
NAME=<your-name>
ROLL_NO=<your-roll-no>
ACCESS_CODE=<your-access-code>
API_BASE_URL=http://4.224.186.213/evaluation-service
```

---

## Problem 2: Notification System Design

Refer to [`notification_system_design.md`](./notification_system_design.md) for the complete architecture and design document.

---

## Problem 3: Logging Middleware

A reusable Express middleware that logs every incoming HTTP request with:
- Timestamp (ISO 8601)
- HTTP method & URL
- Response status code
- Response time (ms)

Located in [`logging_middleware/`](./logging_middleware/).

---

## 📄 License

This project is submitted as part of the Afford Medical Technologies campus placement assessment.
