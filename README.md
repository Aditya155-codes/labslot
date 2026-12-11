# LabSlot – Smart Lab & Equipment Booking

**LabSlot** is a full-stack MERN application that lets students browse shared laboratory equipment, check real-time slot availability, and request reservations without scheduling conflicts—while giving lab administrators an approval workflow, damage-reporting controls, and utilization statistics.

## 1. Problem & Project Overview

University and maker-space labs often rely on manual spreadsheets or chat messages to reserve shared hardware, leading to double-bookings, unclear equipment status, and zero visibility into lab utilization. **LabSlot** solves this with server-side overlap prevention, role-based access (`student` vs. `admin`), and an equipment health workflow.

## 2. Features & Functionality

*   **Role-Based Authentication:** JWT-based login with one-click demo accounts for **Student** and **Admin** workflows.
*   **Equipment Catalog & Filtering:** Browse lab instruments and workstations with category and status (`available`, `damaged`, `maintenance`) filters.
*   **Conflict-Free Slot Booking:** Interactive booking modal fetches taken slots (`GET /api/bookings/availability`) and blocks overlapping reservations at both the UI and API (`409 Conflict`) layers.
*   **My Bookings Tracker:** Students can track reservation statuses (`pending`, `approved`, `rejected`, `cancelled`).
*   **Damage Reporting & Repair:** Any authenticated user can report damaged equipment (automatically blocking new bookings), and admins can mark repaired items back to `available`.
*   **Admin Utilization Dashboard:** Displays booking counts by status, top-booked equipment, damaged item alerts, an approval/rejection queue, and an **Add Equipment** form.

## 3. Technologies Used

*   **Frontend:** React.js (Vite), React Router DOM, Axios, CSS
*   **Backend:** Node.js, Express.js, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
*   **Database:** MongoDB Atlas with Mongoose ODM
*   **AI Development Tool:** CodeZero VS Code Extension (`frigga.code0`)

## 4. Application Architecture

LabSlot uses a decoupled client-server architecture:

```text
labslot/
├── client/                     # React (Vite) frontend on port 5173
│   ├── vite.config.js          # Proxies /api requests to localhost:5000
│   └── src/
│       ├── api/                # Axios client with JWT Bearer interceptor
│       ├── context/            # AuthContext (user session & role state)
│       ├── components/         # Reusable UI cards, modals, status badges
│       └── pages/              # LoginPage, CatalogPage, MyBookingsPage, AdminDashboardPage
├── server/                     # Node.js + Express REST API on port 5000
│   └── src/
│       ├── config/             # db.js (Atlas connection), seed.js (demo users & 6 items)
│       ├── models/             # User, Equipment, Booking (compound time-slot index)
│       ├── middleware/         # authMiddleware (JWT + admin guard), errorHandler
│       ├── utils/              # overlapCheck.js (conflict detection)
│       ├── controllers/        # Auth, Equipment, and Booking business logic
│       └── routes/             # /api/auth, /api/equipment, /api/bookings, /api/health
├── CODE0_LOG.md
└── README.md
```
## 5. Setup & Installation

### Prerequisites
*   Node.js `v18+` and `npm`
*   A MongoDB Atlas cluster (or local MongoDB instance)

### Steps
1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Aditya155-codes/labslot.git
    cd labslot
    ```
2.  **Install backend dependencies:**
    ```bash
    cd server
    npm install
    ```
3.  **Configure backend environment variables:**
    Copy `server/.env.example` to `server/.env` and fill in your values:
    ```env
    PORT=5000
    MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/labslot?retryWrites=true&w=majority
    JWT_SECRET=your_jwt_secret_here
    CLIENT_URL=http://localhost:5173
    ```
4.  **Install frontend dependencies:**
    ```bash
    cd ../client
    npm install
    ```

## 6. Running the Application

Open two terminals from the `labslot/` root:

*   **Terminal 1 – Start the Backend:**
    ```bash
    cd server
    npm run dev
    ```
    The server starts on `http://localhost:5000` and automatically seeds demo users and 6 lab equipment items if the database is empty.

*   **Terminal 2 – Start the Frontend:**
    ```bash
    cd client
    npm run dev
    ```
    Open **`http://localhost:5173`** in your browser.

### Demo Credentials
*   **Student:** `student@labslot.test` / `Student123!` (or click **Demo Student** on `/login`)
*   **Admin:** `admin@labslot.test` / `Admin123!` (or click **Demo Admin** on `/login`)

## 7. Screenshots

## 7. Screenshots

| Login & Demo Access | Equipment Catalog & Slot Modal |
| :---: | :---: |
| [screenshots/login.png] | [screenshots/booking-modal.png] |

| Student Bookings | Admin Dashboard Overview |
| :---: | :---: |
| [screenshots/my-bookings.png] | [screenshots/admin-dashboard.png] |

| Admin Approvals & Equipment Health |
| :---: |
| [screenshots/admin-controls.png] |

## 8. AI Development Experience (CodeZero)

During development, I used the **CodeZero (`frigga.code0`)** VS Code extension in **`asks first` (planned)** mode alongside its **Tasks** and **Git Tree** views. Having CodeZero propose an explicit implementation plan before writing files made it easy to review architecture decisions, verify Mongoose schema constraints, and catch integration mismatches early. Rather than accepting generated code blindly, I independently tested endpoints via PowerShell (`Invoke-RestMethod`), verified UI flows in the browser, and traced edge cases.

## 9. Specific CodeZero Tasks

1.  **Express Server Baseline & Mongoose Schemas**
    *   *How CodeZero Helped:* Scaffolded `server/src` (`db.js`, `app.js`, `server.js`) and generated `User`, `Equipment`, and `Booking` schemas in one planned batch.
    *   *Independently Verified:* Confirmed `"type": "module"` in `server/package.json`, checked the `Booking` compound index (`equipmentId`, `startTime`, `endTime`), configured Atlas credentials in `.env`, and verified `GET /api/health` returned `200 OK`.
    *   *Outcome:* Clean, modular backend foundation connected to MongoDB Atlas.
2.  **Auth, Seeding, Overlap Detection & Core APIs**
    *   *How CodeZero Helped:* Built `seed.js`, JWT `authMiddleware.js`, `errorHandler.js`, `overlapCheck.js`, and all `/api/auth`, `/api/equipment`, and `/api/bookings` controllers and routes.
    *   *Independently Verified:* Audited `overlapCheck.js` to ensure back-to-back slots are allowed while overlapping `pending`/`approved` slots return `409 Conflict`, and tested login, booking creation (`201`), and overlap rejection (`409`) via PowerShell.
    *   *Outcome:* Fully validated REST API with role-based access and conflict protection.
3.  **React Frontend & API Integration**
    *   *How CodeZero Helped:* Generated `AuthContext`, the Axios JWT interceptor, Vite `/api` proxy, and the four main pages (`LoginPage`, `CatalogPage`, `MyBookingsPage`, `AdminDashboardPage`).
    *   *Independently Verified:* Walked through all five user workflows in Brave—student booking, taken-slot disabling, damage reporting, admin approve/reject, and equipment repair.
    *   *Outcome:* Responsive, end-to-end functional UI with clear loading and error feedback.
4.  **Edge-Case Guards & UI Debugging**
    *   *How CodeZero Helped:* Audited `AuthContext` and `CatalogPage` in planned mode to prevent unauthenticated bootstrap calls, disable booking on `damaged`/`maintenance` items, and reset modal error state on close/reopen.
    *   *Independently Verified:* Tested `/login` in an Incognito window (identifying that the local `Unauthorized` badge was from Vite 8 DevTools rather than an app API call) and verified damaged items block booking in the UI.
    *   *Outcome:* Hardened UI state transitions and error handling before submission.

## Known Limitations

*   Booking slots are currently fixed to 1-hour UTC intervals (`09:00–17:00`) rather than custom user-selected durations or local timezone conversion.
*   Uses seeded demo accounts instead of self-service user registration or email notifications on booking approval/rejection.