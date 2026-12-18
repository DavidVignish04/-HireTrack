# HireTrack — Job Application, Interview & Deadline Tracker

**HireTrack** is a full-stack **MERN** (`MongoDB`, `Express.js`, `React.js`, `Node.js`) web application that helps job seekers organize their entire recruitment lifecycle in one centralized workspace. Instead of juggling spreadsheets, email threads, and scattered calendar notes, candidates can manage job opportunities from initial discovery through interviews and offers with deadline urgency alerts, prep checklists, and automatic stage history.

---

## Problem Statement

Job seekers applying across dozens of companies frequently lose track of:
- Which pipeline stage each application is currently in (`Saved`, `Applied`, `Assessment`, `Interviewing`, `Offer`, `Rejected`, `Withdrawn`)
- Upcoming interview schedules, round formats, interviewers, and video meeting links
- Application or follow-up deadlines that are approaching or overdue
- Preparation tasks and status change history across multiple opportunities

**HireTrack** solves this by combining a MongoDB-aggregated metrics dashboard, dual Kanban and Table application views, a tabbed slide-over detail workspace for interviews and prep checklists, and a dedicated chronological schedule view.

---

## Features & Functionality

### 1. Authentication, Session Revocation & Demo Workspace
- **JWT Authentication**: User registration and login (`bcryptjs` password hashing, `HS256` JWT tokens with unique `jti` identifiers, and password strength validation requiring at least 8 characters with letters and numbers).
- **Server-Side Logout Revocation**: Signing out calls `POST /api/auth/logout`, recording the token's `jti` in a MongoDB TTL-indexed `RevokedToken` collection (`expireAfterSeconds: 0`) so signed-out tokens are immediately rejected with `401 TOKEN_REVOKED`.
- **1-Click Demo Workspace**: Launches a seeded demo workspace (`DEMO_EMAIL` / `DEMO_ENABLED` configurable via environment variables) with realistic applications, interviews, deadlines, and stage history, plus an authorized **Reset Sample Data** control scoped strictly to the demo account.

### 2. Dashboard Overview (`/`)
- **KPI Summary Cards**: Total applications, active pipeline volume, upcoming interviews, deadlines within 7 days, open prep tasks, offers count, and progression/response rate.
- **Interactive Pipeline Breakdown**: Stage distribution bar and per-stage progress rows; clicking any stage filters the Applications view directly.
- **Upcoming Interviews & Deadlines Feed**: Chronological preview of scheduled rounds (with join links) and urgency-badged deadlines (`Overdue`, `Due today`, `Due in Xd`).
- **Recent Pipeline Activity**: Timeline of the latest application status transitions.

### 3. Applications Pipeline (`/applications`)
- **Dual Views**:
  - **Kanban Board View**: 7 stage columns (`295px` width) supporting HTML5 drag-and-drop, quick stage `<select>` controls on every card, and per-column `+` add buttons (switching to a responsive card grid when filtered to a single stage).
  - **Table View**: Dense tabular layout with inline stage switching, deadline urgency badges, interview counts, and view/delete actions.
- **Search, Multi-Filter & Sort**: Instant search across company, role title, location, tags, and source; stage filter pill tabs with live counts; filters for priority and work mode (`Remote`, `Hybrid`, `Onsite`); sorting by recently updated, nearest deadline, applied date, or company A–Z (plus backend `jobType` query support).
- **CSV Export**: Client-side CSV export (`client/src/utils/csvExport.js`) with formula-injection prefix sanitization and proper RFC-4180 quote escaping.

### 4. Application Detail Workspace (Slide-Over Drawer)
- **Overview Tab**: Metadata, compensation, source, recruiter contact (`mailto:` link), posting URL, tags, and notes.
- **Interviews Tab**: Schedule interview rounds (`roundName`, `roundType`, `scheduledAt`, `durationMinutes`, `format`, `meetingLink`, `interviewer`, `prepNotes`), mark rounds completed, or delete rounds while preserving omitted fields during partial updates.
- **Checklist Tab**: Track preparation progress with a live completion bar; add, toggle, and delete action items.
- **Timeline Tab**: Automatically records stage transitions (`fromStatus → toStatus`) with timestamps and notes (capped at the latest 50 transitions).

### 5. Interviews & Deadlines Schedule (`/schedule`)
- Chronological agenda with filter tabs (`All Agenda`, `Upcoming Interviews`, `Deadlines`, `Past History`), calendar date tiles, 1-click **Mark Completed** controls, and direct links into application details.

---

## Technology Stack

- **Frontend**: React `18.3.1`, React Router `6.30.6`, Tailwind CSS `3.4.19`, Vite `6.4.6`, Lucide React `0.469.0`, Vitest `2.1.9`, React Testing Library `16.3.3`, jsdom `25.0.1`
- **Backend**: Node.js `v20.19.6`, Express `4.22.3`, Mongoose `8.24.13`, Zod `3.25.76`, `bcryptjs` `2.4.3`, `jsonwebtoken` `9.0.3`, `helmet` `8.3.1`, `cors` `2.8.6`, `morgan` `1.12.1`, `express-rate-limit` `7.5.1`, `dotenv` `16.6.1`, Supertest `7.3.2`, Vitest `2.1.9`
- **Database**: MongoDB `7.0.30`
- **Tooling**: `concurrently` `9.2.5`, `nodemon` `3.1.14`

---

## Architecture

```mermaid
flowchart LR
  Browser["Browser (React 18 SPA)"] -->|"/api/* (JSON + Bearer JWT)"| Proxy["Vite Dev Server (:5173) / Static Host"]
  Proxy -->|"HTTP Request"| API["Express.js REST API (:5000)"]
  API -->|"Helmet, CORS, Rate Limit, Morgan"| Auth["JWT + RevokedToken Middleware"]
  Auth -->|"Zod Schema Validation"| Controllers["Controllers & $facet Aggregation"]
  Controllers -->|"Mongoose ODM"| MongoDB[("MongoDB (:27017)")]
```

For schema details and payload examples, see [docs/architecture.md](docs/architecture.md).

---

## Folder Structure

```
HireTrack/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── api/                # Fetch client & auth/application/dashboard API helpers
│   │   ├── components/         # Common UI, Layout Shell, Dashboard & Application components
│   │   ├── constants/          # Status enums, priorities, badge tone maps
│   │   ├── context/            # AuthContext (JWT hydration, login, logout revocation, demo mode)
│   │   ├── pages/              # AuthPage, DashboardPage, ApplicationsPage, SchedulePage
│   │   ├── test/               # Frontend unit & component tests (Vitest + RTL)
│   │   └── utils/              # Deadline urgency & safe CSV export helpers
│   └── vite.config.js          # Dev proxy (/api -> http://localhost:5000) & Vitest config
├── server/                     # Express + MongoDB REST API
│   ├── src/
│   │   ├── config/             # Environment validation & Mongoose connection helpers
│   │   ├── constants/          # Domain enums & embedded array caps
│   │   ├── controllers/        # Auth, Applications & Dashboard ($facet) controllers
│   │   ├── middleware/         # JWT + revocation check, Zod validation, sanitized error handler
│   │   ├── models/             # User, Application & RevokedToken Mongoose models
│   │   ├── routes/             # Health, Auth, Applications & Dashboard routes
│   │   ├── scripts/            # CLI demo seed script (`npm run seed`)
│   │   ├── utils/              # ApiError, asyncHandler, JWT sign/verify & demo seed helper
│   │   └── validators/         # Zod schemas for auth, applications, interviews & tasks
│   ├── tests/                  # Backend integration tests (Vitest + Supertest)
│   └── vitest.config.js
├── docs/
│   └── architecture.md         # Architecture & API documentation
├── scripts/
│   └── dev.mjs                 # Dev launcher (auto-starts user-space mongod when needed)
├── .env.example                # Root env template
├── docker-compose.yml          # Optional MongoDB 7 container
└── package.json                # Workspace orchestration scripts
```

---

## Installation Instructions

### Prerequisites
- **Node.js** v18+ (verified on `v20.19.6`)
- **npm** v9+ (verified on `10.8.2`)
- **MongoDB** v6+ locally (`mongod`) or Docker / MongoDB Atlas URI

### Install Dependencies

Clone this repository or extract the source ZIP. From the folder containing both `client/` and `server/`, run the following command.
```bash
npm run install:all
```

---

## Environment Variables

Copy `server/.env.example` to `server/.env`:
```bash
cp server/.env.example server/.env
```

| Variable | Default / Example | Required in Prod | Description |
| --- | --- | --- | --- |
| `PORT` | `5000` | No | Express API port |
| `NODE_ENV` | `development` | Yes | `development`, `test`, or `production` |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/hiretrack` | Yes | MongoDB connection string |
| `JWT_SECRET` | `replace-with-a-strong-random-secret-at-least-32-chars` | Yes | Must be `>= 32` chars and non-placeholder in production; dev omits generate an ephemeral random secret |
| `JWT_EXPIRES_IN` | `7d` | No | JWT expiration window |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Yes | Comma-separated allowed CORS origin(s) |
| `DEMO_ENABLED` | `true` (dev/test), `false` (prod unless set) | No | Enables `/api/auth/demo` and `/api/auth/demo/reset` |
| `DEMO_EMAIL` | `demo@hiretrack.app` | No | Email used for the 1-click demo workspace account |
| `DEMO_PASSWORD` | *(optional)* | No | Optional password for CLI seeding; if omitted, a random secret is generated at runtime |

---

## Running Frontend & Backend

### Development Mode (Recommended)
```bash
npm run dev
```
- `scripts/dev.mjs` checks whether MongoDB is already listening on `127.0.0.1:27017`. If not, and `mongod` is installed on `PATH`, it automatically launches a user-space `mongod` instance storing data in `.mongodb-data/` (no `sudo` needed), then starts both:
  - **Frontend (Vite)**: `http://localhost:5173`
  - **Backend API (Express + nodemon)**: `http://localhost:5000/api` (`GET /api/health`)

### Separate Terminals or Docker MongoDB
```bash
docker compose up -d
# Terminal 1
npm run dev:server
# Terminal 2, from the project root
npm run dev:client
```

### Seed Sample Demo Data (Optional)
```bash
npm run seed
```
Or click **1-Click Demo Workspace** on the Sign In screen (`http://localhost:5173/auth`).

### Production build

Run `npm run build` to generate `client/dist`. Serve that directory with a static host configured for SPA routing. Start the API with `npm start` after setting production variables, and route `/api` to Express.

---

## API Endpoint Documentation

All `/api/applications/*`, `/api/dashboard/*`, `/api/auth/me`, `/api/auth/logout`, and `/api/auth/demo/reset` routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Request Body / Query | Response / Notes |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | `200` `{ service, status, database, timestamp }` |
| `POST` | `/api/auth/register` | `{ name, email, password (8+ chars, letter+digit), targetRole? }` | `201` `{ user, token }` (`409` on duplicate email) |
| `POST` | `/api/auth/login` | `{ email, password }` | `200` `{ user, token }` (`401` on invalid credentials) |
| `POST` | `/api/auth/logout` | — | `200` Revokes current JWT `jti` |
| `POST` | `/api/auth/demo` | — | `200` `{ user, token }` (rate-limited; `403` if demo disabled) |
| `POST` | `/api/auth/demo/reset` | — | `200` Resets demo applications (`403` for non-demo users) |
| `GET` | `/api/auth/me` | — | `200` `{ user }` |
| `GET` | `/api/dashboard/summary` | — | `200` `{ metrics, statusCounts, priorityCounts, upcomingInterviews, pastInterviews, upcomingDeadlines, recentActivity }` |
| `GET` | `/api/applications` | Query: `search`, `status`, `priority`, `workMode`, `jobType`, `sortBy`, `sortOrder` | `200` `{ applications, total }` |
| `POST` | `/api/applications` | `{ company, roleTitle, status?, jobType?, workMode?, location?, salaryRange?, jobUrl?, source?, priority?, appliedDate?, deadline?, recruiterName?, recruiterEmail?, tags?, notes?, statusNote? }` | `201` `{ application }` |
| `GET` | `/api/applications/:id` | — | `200` `{ application }` (`404` if not owned) |
| `PUT` / `PATCH` | `/api/applications/:id` | Any subset of editable application fields (non-empty) | `200` `{ application }` (preserves omitted fields & `appliedDate`) |
| `PATCH` | `/api/applications/:id/status` | `{ status, note? }` | `200` `{ application }` (logs `statusHistory`) |
| `DELETE` | `/api/applications/:id` | — | `200` `{ deletedId }` |
| `POST` | `/api/applications/:id/interviews` | `{ roundName, roundType?, scheduledAt, durationMinutes?, format?, meetingLink?, interviewer?, status?, prepNotes?, outcomeNotes? }` | `201` `{ application }` (max 25 rounds) |
| `PATCH` | `/api/applications/:id/interviews/:interviewId` | Any subset of interview fields (non-empty) | `200` `{ application }` |
| `DELETE` | `/api/applications/:id/interviews/:interviewId` | — | `200` `{ application }` |
| `POST` | `/api/applications/:id/tasks` | `{ title, completed?, dueDate? }` | `201` `{ application }` (max 50 tasks) |
| `PATCH` | `/api/applications/:id/tasks/:taskId` | `{ title?, completed?, dueDate? }` (non-empty) | `200` `{ application }` |
| `DELETE` | `/api/applications/:id/tasks/:taskId` | — | `200` `{ application }` |

---

## Database Design

1. **`users` (`User`)**: Stores `name`, `email` (unique, lowercased), `passwordHash` (`select: false`), `targetRole`, `isDemo`, and timestamps.
2. **`revokedtokens` (`RevokedToken`)**: Stores revoked JWT `jti` values with `expiresAt` indexed with `expireAfterSeconds: 0` so expired revocation records are purged automatically by MongoDB.
3. **`applications` (`Application`)**: Stores user-owned job applications (`userId` reference) with bounded embedded arrays (`interviews` max 25, `tasks` max 50, `tags` max 10, `statusHistory` capped at latest 50) and compound `userId`-scoped indexes covering `updatedAt`, `status`, `deadline`, `appliedDate`, `company`, and `createdAt` sorts.

---

## Tests and browser walkthrough

Use a dedicated disposable database. The backend test setup deletes users, applications and revoked tokens before each test. The example assumes a local MongoDB listening on port 27017.

```bash
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/hiretrack_test npm run test:server
npm run test:client
npm run build
```

All 15 backend tests and 12 frontend tests passed in the reviewed source snapshot. The API tests ran on an isolated MongoDB 7.0.14 instance. The Vite production build also passed.

## Screenshots

Select **1-Click Demo Workspace** on the sign-in page to explore the sample applications. These screenshots show the running app with demo data.

![Sign-in and demo access](docs/screenshots/login.png)

![Dashboard with pipeline metrics](docs/screenshots/dashboard.png)

![Job applications](docs/screenshots/applications.png)

![Interviews and deadlines](docs/screenshots/schedule.png)

---

## Known Limitations

- **Embedded Subdocuments**: Interviews, tasks, and status history are embedded in each `Application` document (capped at 25 interviews, 50 tasks, and 50 history entries). This is fast and atomic for single-candidate usage, though cross-user recruiting workflows would require separate collections.
- **No Background Email/Calendar Sync**: Deadlines and upcoming interviews are surfaced inside the dashboard and schedule views rather than via automated email notifications or Google Calendar webhooks.
- **Single-User Accounts**: Workspaces are strictly user-scoped without team sharing or reviewer comments.
- Browser checks covered desktop demo login and navigation. Mobile interactions and drag-and-drop still need manual testing.

---

## Future Improvements

- Add optional `Job Type` dropdown filter in `FilterBar.jsx` (the backend `GET /api/applications?jobType=...` filter is already implemented).
- Add `.ics` calendar export for scheduled interviews and email/webhook reminders for approaching deadlines.
- Add pagination or cursor-based loading to `GET /api/applications` if a candidate tracks hundreds of historical roles.
- Configure ESLint + Prettier and GitHub Actions CI to automate test and build checks on pull requests.

---

## AI-assisted development

Antigravity helped build the initial MERN application and later completed validation fixes, dashboard aggregation, logout handling and automated tests. CodeZero (`frigga.code0`) assisted with three specific activities in VS Code.

| Activity | CodeZero contribution | Verification and outcome |
| --- | --- | --- |
| Trace application updates | Traced requests through the validator and controller. | The route and controller review identified where to check omitted values. The update controller calls `assignProvidedFields` before handling status changes. |
| Review backend behavior | Flagged logout, demo reset permissions and dashboard processing for review. | The final authentication tests cover session-specific logout and demo reset permissions. Both dashboard aggregation tests passed. |
| Debug partial updates | Helped write reproduction scripts, explicit update schemas and a helper that skips undefined values. | Parsing a status-only object with `createApplicationSchema.partial()` under Zod 3.25.76 returned only the status. The suspected default overwrite was not reproduced in that check. The final regression tests cover omitted values, explicit clearing and empty updates. |

Antigravity restored blank-company and empty-update checks after the initial edits. ChatGPT assisted with the final source review, test execution and browser screenshots. These checks establish the behavior of the submitted code. They do not establish that every issue proposed during the audit occurred in the original version.
