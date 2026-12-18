# HireTrack — Architecture & API Reference

## System Overview

HireTrack is a modular MERN application split into two decoupled packages:

- **`client/`**: React 18 SPA bundled with Vite, styled with Tailwind CSS, using React Router v6 and a centralized `AuthContext` + fetch-based API layer.
- **`server/`**: Express.js REST API using Mongoose ODM for MongoDB persistence, Zod schemas for request validation, `bcryptjs` for password hashing, and JWT Bearer tokens (`HS256` with `jti` revocation support) for authentication.

```mermaid
flowchart LR
  User["Job Seeker Browser"] --> Client["React 18 + Vite UI (:5173)"]
  Client -->|"/api/* proxy (JSON + Bearer JWT)"| Express["Express.js REST API (:5000)"]
  Express -->|"Auth, Zod, Rate Limit, Error Handler"| Controllers["Controllers & Aggregation"]
  Controllers -->|"Mongoose ODM"| Mongo[("MongoDB (:27017)")]
```

## Data Model Design

### `User`
- `name`, `email` (unique, lowercased), `passwordHash` (`select: false`), `targetRole`, `isDemo`.

### `RevokedToken`
- `jti` (unique string), `expiresAt` (`Date` with MongoDB TTL index `expireAfterSeconds: 0` for automatic cleanup of logged-out JWT tokens).

### `Application`
- Core metadata: `userId` (indexed ref), `company`, `roleTitle`, `status`, `jobType`, `workMode`, `location`, `salaryRange`, `jobUrl`, `source`, `priority`, `appliedDate`, `deadline`, `recruiterName`, `recruiterEmail`, `tags[]` (max 10), `notes`.
- Bounded embedded subdocuments:
  - `interviews[]` (max 25): `roundName`, `roundType`, `scheduledAt`, `durationMinutes`, `format`, `meetingLink`, `interviewer`, `status`, `prepNotes`, `outcomeNotes`.
  - `tasks[]` (max 50): `title`, `completed`, `dueDate`.
  - `statusHistory[]` (capped at latest 50): `fromStatus`, `toStatus`, `note`, `changedAt`.
- Compound indexes scoped by `userId` for all supported filter and sort operations:
  - `{ userId: 1, updatedAt: -1 }`
  - `{ userId: 1, status: 1, updatedAt: -1 }`
  - `{ userId: 1, deadline: 1, updatedAt: -1 }`
  - `{ userId: 1, appliedDate: -1, updatedAt: -1 }`
  - `{ userId: 1, company: 1, updatedAt: -1 }`
  - `{ userId: 1, createdAt: -1, updatedAt: -1 }`

## REST API Endpoints

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API & MongoDB health check |
| `POST` | `/api/auth/register` | Public | Register user & issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `POST` | `/api/auth/logout` | Bearer | Revoke current JWT `jti` |
| `POST` | `/api/auth/demo` | Public (rate-limited) | Sign into seeded demo workspace |
| `POST` | `/api/auth/demo/reset` | Bearer + Demo user (rate-limited) | Reset demo sample data |
| `GET` | `/api/auth/me` | Bearer | Fetch current user profile |
| `GET` | `/api/dashboard/summary` | Bearer | MongoDB `$facet` aggregated KPIs, interviews, deadlines & activity |
| `GET` | `/api/applications` | Bearer | List/search/filter/sort applications |
| `POST` | `/api/applications` | Bearer | Create application |
| `GET` | `/api/applications/:id` | Bearer | Get single owned application |
| `PUT` | `/api/applications/:id` | Bearer | Partial/full application update preserving omitted fields |
| `PATCH` | `/api/applications/:id` | Bearer | Partial application update preserving omitted fields |
| `PATCH` | `/api/applications/:id/status` | Bearer | Move stage & log history |
| `DELETE` | `/api/applications/:id` | Bearer | Delete application |
| `POST` | `/api/applications/:id/interviews` | Bearer | Schedule interview round |
| `PATCH` | `/api/applications/:id/interviews/:interviewId` | Bearer | Update interview status/notes |
| `DELETE` | `/api/applications/:id/interviews/:interviewId` | Bearer | Remove interview round |
| `POST` | `/api/applications/:id/tasks` | Bearer | Add checklist action item |
| `PATCH` | `/api/applications/:id/tasks/:taskId` | Bearer | Toggle/edit checklist item |
| `DELETE` | `/api/applications/:id/tasks/:taskId` | Bearer | Remove checklist item |

All error responses use a uniform shape:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error summary",
    "details": []
  }
}
```
