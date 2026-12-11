# CodeZero (frigga.code0) Development Log

## Activity 1: Express Server Baseline & Mongoose Schemas
- **Task:** Scaffold the `/server/src` Express setup (`db.js`, `app.js`, `server.js`) and create the `User`, `Equipment`, and `Booking` Mongoose models.
- **How CodeZero Helped:** Used CodeZero in `asks first` (planned) mode to generate the modular folder structure, ES module configuration, and all three schemas in one planned batch.
- **What I Independently Verified:** Checked `server/package.json` for `"type": "module"`, confirmed the `Booking` compound index (`equipmentId`, `startTime`, `endTime`), fixed `MONGO_URI` in `server/.env`, and tested `GET http://localhost:5000/api/health` in the browser.
- **Final Outcome:** Server starts cleanly on port 5000, connects to MongoDB Atlas, and `/api/health` returns `200 OK` (`{"status":"ok"}`).

## Activity 2: Auth, Seed Data, Overlap Check & Core APIs
- **Task:** Implement demo user/equipment seeding, JWT authentication middleware, centralized error handling, booking overlap validation, and all `/api/auth`, `/api/equipment`, and `/api/bookings` endpoints.
- **How CodeZero Helped:** Generated the controllers, routes, `overlapCheck.js` query logic, `authMiddleware.js`, and MongoDB aggregation pipeline for `/api/bookings/stats` in one planned session.
- **What I Independently Verified:** Reviewed `overlapCheck.js` to confirm back-to-back slots are allowed while overlapping `pending`/`approved` slots are blocked, checked that `errorHandler.js` runs after routes in `app.js`, and ran PowerShell `Invoke-RestMethod` tests for login, equipment listing, booking creation (`201`), and overlapping booking rejection (`409 Conflict`). 

## Activity 3: React Frontend & API Integration
- **Task:** 
- **How CodeZero Helped:** 
- **What I Independently Verified:** 
- **Final Outcome:** 

## Activity 4: End-to-End Debugging & Edge-Case Fixes
- **Task:** 
- **How CodeZero Helped:** 
- **What I Independently Verified:** 
- **Final Outcome:**