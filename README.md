<div align="center">

# Exam HallMate

**Exam seating, invigilation and hall management for colleges.**

Automatically generates conflict-free seating plans, assigns invigilation duties to staff,
and gives admins and teachers separate dashboards for exam day.

[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript 5.8](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express 4](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7_driver-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Deployed on Vercel](https://img.shields.io/badge/Vercel-live-000000?logo=vercel&logoColor=white)](https://exam-hall-mate.vercel.app/)

**[Live demo](https://exam-hall-mate.vercel.app/)** · [Demo credentials](#seeding-the-database)

</div>

---

## Contents

- [Overview](#overview)
- [What it does](#what-it-does)
- [Tech stack](#tech-stack)
- [Key engineering decisions](#key-engineering-decisions)
- [Screenshots](#screenshots)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Seeding the database](#seeding-the-database)
- [npm scripts](#npm-scripts)
- [API reference](#api-reference)
- [Application routes](#application-routes)
- [Data model](#data-model)
- [WhatsApp chatbot (submodule)](#whatsapp-chatbot-submodule)
- [Deployment](#deployment)
- [Limitations and roadmap](#limitations-and-roadmap)
- [Author](#author)

---

## Overview

Running a college examination means answering the same questions every time: which student
sits where, which teacher watches which room, and who is absent. Most departments still do this
with spreadsheets, a whiteboard and a lot of re-typing, and the result is easy to get wrong
(two students from the same branch side by side, one teacher booked for two rooms in the same
shift).

Exam HallMate turns that workflow into a web app. Admins import students from CSV, keep a room
inventory and schedule exams; the app then generates a branch-mixed seating plan that fits the
available capacity and assigns invigilation duties under hard constraints (no same-department
invigilators, no double booking in a shift, a per-cycle duty cap) while balancing load across
staff. Teachers log in separately and see only their own duties, the seating chart for their
rooms, and tools to mark absentees and raise incident reports. The whole thing is a single
TypeScript codebase: a React 19 SPA and an Express API sharing one `types.ts`, backed by
MongoDB.

---

## What it does

Exam HallMate replaces the spreadsheet-and-whiteboard workflow most departments use to run
examinations. It has two roles with separate experiences:

**Admin (SuperAdmin)**
- Import students in bulk from CSV, organised by department, semester and batch
- Maintain the room inventory with per-room capacity
- Schedule exams across multiple branches and semesters
- Generate a seating plan automatically — students from the same branch are spread apart
  so that no two neighbours sit the same paper
- Auto-assign invigilation duties across available teachers, balancing the load
- Review incident reports raised by staff and mark them resolved

**Teacher (Staff)**
- See only their own assigned duties and rooms
- View the seating chart for the rooms they are invigilating
- Mark students absent and raise incident reports
- Manage their own profile

Seating and invigilation are produced by dedicated algorithms in
`services/seatingAlgorithm.ts` and `services/invigilationAlgorithm.ts` (see
[Key engineering decisions](#key-engineering-decisions)).

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, React Router 7 (`HashRouter`), Vite 6, TypeScript 5.8 |
| Styling | Tailwind CSS (via CDN, configured inline in `index.html`) |
| UI | Headless UI, Lucide, FontAwesome, Recharts |
| Backend | Node.js, Express 4, TypeScript (ESM via `ts-node`) |
| Database | MongoDB (official `mongodb` v7 driver — no ODM) |
| Auth | JWT (`jsonwebtoken`) with `bcrypt` password hashing |
| Hosting | Vercel |

The frontend and API run as two processes in development and are stitched together by Vite's
dev proxy. In production, Express serves the built `dist/` folder itself.

---

## Key engineering decisions

- **Seating allocation (`services/seatingAlgorithm.ts`).** Eligible students (branch in the
  exam's branch list, matching semester) are grouped by branch and interleaved round-robin, so
  consecutive seats alternate branches and no two neighbours write the same paper. A Fisher-Yates
  shuffle then breaks predictable patterns. Active rooms are sorted by capacity (largest first)
  and filled sequentially; seats map onto a 4-column grid (`row = ceil(seat/4)`,
  `col = (seat-1) % 4 + 1`) so the chart can be rendered directly. The algorithm fails fast with
  a clear message when no students match or total active capacity is too small.
- **Invigilation assignment as constrained greedy search
  (`services/invigilationAlgorithm.ts`).** Each exam x room pair becomes a `Main` duty slot,
  plus a `Reliever` slot when the exam runs longer than 2 hours. Slots are processed in
  chronological order; for each slot the candidate teachers are filtered by hard constraints
  (not from the exam's own department, no second duty in the same date and shift, at most 5
  duties per cycle) and the survivor with the lowest fitness score wins. The score penalises
  current duty count (x10), a duty in an adjacent shift on the same day (+50) and repeat
  assignment to the same room (+10), which spreads load while keeping schedules humane.
  Slots that cannot be filled are returned as `unassignedSlots` rather than silently dropped.
- **Algorithms run in the browser, persistence runs on the server.** `pages/Seating.tsx` and
  `pages/Invigilation.tsx` call the pure algorithm functions client-side and then `POST` the
  result to `/api/seating` and `/api/invigilations/bulk`. This keeps the Express API thin
  (CRUD plus auth) and makes the algorithms trivially unit-testable with no database.
- **One `types.ts` for both tiers.** Students, rooms, exams, seat assignments and duty records
  are typed once and imported by routes, services and React pages, so a schema change is a
  compile error instead of a runtime surprise.
- **JWT auth with role guards on both ends.** `routes/authRoutes.ts` signs a 24-hour token
  after a `bcrypt` comparison; `middleware/authMiddleware.ts` verifies it and exposes
  `requireRole([...])` for route-level checks. On the client, `App.tsx` wraps the `/admin/*` and
  `/staff/*` trees in a `ProtectedRoute` keyed on `SuperAdmin` or `Teacher`.
- **Serverless-friendly MongoDB access.** `services/database.ts` caches the `Db` handle in
  module scope and `middleware/dbMiddleware.ts` attaches it to every request, so Vercel
  invocations reuse the connection instead of reconnecting per call. The official `mongodb` v7
  driver is used directly, with no ODM layer.
- **Single deployable.** `server.ts` mounts the API under `/api`, serves the Vite build from
  `dist/` and falls back to `index.html` for client routes, so one Vercel project hosts both
  the SPA and the API.

---

## Screenshots

Screenshots coming soon.

<!-- add images under docs/screenshots and reference them here -->

---

## Project structure

```
.
├── App.tsx                  # Router + role-based route guards
├── index.tsx                # React entry point
├── index.html               # HTML shell + inline Tailwind config
├── server.ts                # Express app: middleware, route mounting, static + SPA fallback
├── types.ts                 # Shared TypeScript types (frontend and backend)
├── vite.config.ts           # Vite config, dev proxy /api -> :3001
│
├── middleware/
│   ├── authMiddleware.ts    # JWT verification + requireRole() guard
│   └── dbMiddleware.ts      # Attaches a cached Db handle to every request
│
├── routes/                  # Express routers, one per resource
│   ├── authRoutes.ts        │   examRoutes.ts        │   invigilationRoutes.ts
│   ├── roomRoutes.ts        │   seatingRoutes.ts     │   studentRoutes.ts
│   └── teacherRoutes.ts
│
├── services/                # Frontend API clients + backend domain logic
│   ├── database.ts          # MongoDB connection (cached across invocations)
│   ├── seatingAlgorithm.ts  # Seat allocation logic
│   └── invigilationAlgorithm.ts
│
├── pages/                   # One component per screen (admin + staff)
├── components/              # Shared UI: tables, grids, modals, alerts
├── utils/                   # CSV parsing, student helpers
├── scripts/
│   ├── seed.ts              # Creates collections + a default admin and teacher
│   └── fix_teachers.ts      # One-off data repair script
└── chatbot/
    └── chatbot-gemini-wp/   # Git submodule — WhatsApp bot (see below)
```

> Note: `services/` holds both the browser-side fetch wrappers and some server-side domain
> logic. Files imported by `server.ts` are backend; files imported by `pages/` are frontend.

---

## Getting started

**Prerequisites:** Node.js 18+, and a MongoDB database (Atlas or local).

```bash
# 1. Clone, including the chatbot submodule
git clone --recurse-submodules https://github.com/shraddha1727/Exam-HallMate.git
cd Exam-HallMate

# 2. Install dependencies
npm install

# 3. Create your .env (see the next section)
cp .env.example .env   # then fill in the values

# 4. Seed the database with collections and a default admin
npm run seed

# 5. Start the API (:3001) and the web app (:3000) together
npm run dev
```

Open <http://localhost:3000>.

If you cloned without `--recurse-submodules`, run `git submodule update --init --recursive`.

---

## Environment variables

Create a `.env` file in the project root. **It is gitignored — never commit it.**

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string. The server exits at boot if this is missing. |
| `MONGODB_DB_NAME` | No | Database name. Defaults to `spi`. |
| `JWT_SECRET` | **Yes in production** | Secret used to sign and verify auth tokens. See [Limitations and roadmap](#limitations-and-roadmap). |
| `PORT` | No | API port. Defaults to `3001`. |
| `GEMINI_API_KEY` | No | Only needed for the WhatsApp chatbot. |

Example:

```env
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority"
MONGODB_DB_NAME="spi"
JWT_SECRET="<a long random string>"
PORT=3001
```

> `VITE_API_URL` appears in some older `.env` files but is **not used** — the frontend calls
> the API with relative `/api/...` paths, which the Vite proxy handles in development and
> Express serves directly in production.

---

## Seeding the database

`npm run seed` creates the required collections and inserts two accounts:

| Role | Email | Password |
| --- | --- | --- |
| SuperAdmin | `admin@viva.edu` | `admin123` |
| Teacher | `teacher@viva.edu` | `teacher123` |

**Change both passwords before exposing the app to anyone.** These are development defaults
published in this repository.

---

## npm scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Runs the API and the web app concurrently |
| `npm run dev:api` | API only, on `:3001`, with `nodemon` hot-reload |
| `npm run dev:web` | Vite dev server only, on `:3000` |
| `npm run build` | Production build of the frontend into `dist/` |
| `npm run preview` | Serve the built frontend locally |
| `npm run server` | Run the Express server without watch mode |
| `npm run seed` | Create collections and seed the default accounts |
| `npm run fix:teachers` | One-off script to repair teacher records |

---

## API reference

All endpoints are prefixed with `/api`. Protected routes expect an
`Authorization: Bearer <token>` header.

### Auth — `/api/auth`
| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/login` | Log in as admin or teacher; returns a JWT valid for 24h |
| `POST` | `/register` | Create an Admin or Staff account |

### Students — `/api/students`
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/all` | Every student |
| `GET` | `/` | Students filtered by branch / semester / batch |
| `GET` | `/stats` | Counts grouped by department and semester |
| `POST` | `/bulk` | Bulk import (used by the CSV importer) |
| `DELETE` | `/` | Delete students matching a filter |

### Teachers — `/api/teachers`
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | List teachers |
| `POST` | `/` | Create a teacher |
| `DELETE` | `/:id` | Delete a teacher |

### Rooms — `/api/rooms`
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | List rooms |
| `POST` | `/` | Create a room |
| `DELETE` | `/:id` | Delete a room |

### Exams — `/api/exams`
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | List exams |
| `POST` | `/` | Create an exam |
| `POST` | `/bulk` | Bulk create exams |
| `DELETE` | `/:id` | Delete an exam |

### Seating — `/api/seating`
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/:examId` | Seating plan for one exam |
| `POST` | `/` | Generate and store a seating plan |

### Invigilation — `/api/invigilations`
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | List duty assignments |
| `POST` | `/` | Create an assignment |
| `POST` | `/bulk` | Auto-assign duties in bulk |
| `DELETE` | `/` | Clear assignments matching a filter |

### Health
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns `OK` |

---

## Application routes

The app uses `HashRouter`, so URLs look like `https://host/#/admin/dashboard`.

**Public**
- `/` — landing page
- `/login` — login and registration

**Admin** (requires the `SuperAdmin` role)
- `/admin/dashboard`, `/admin/rooms`, `/admin/students`, `/admin/exams`,
  `/admin/seating`, `/admin/teachers`, `/admin/invigilation`, `/admin/reports`, `/admin/profile`

**Staff** (requires the `Teacher` role)
- `/staff/dashboard`, `/staff/duties`, `/staff/rooms`, `/staff/profile`

Both role groups are wrapped in a `ProtectedRoute` guard in `App.tsx`; unknown paths redirect
to `/`.

---

## Data model

MongoDB collections, all typed in `types.ts`:

| Collection | Key fields |
| --- | --- |
| `admins` | `id`, `name`, `email`, `password` (bcrypt), `role: 'SuperAdmin'` |
| `teachers` | `id` (e.g. `T001`), `name`, `email`, `department`, `phone`, `password` |
| `students` | `enrollNo`, `name`, `branch`, `semester`, `batch` |
| `rooms` | `id`, `roomNumber`, `capacity`, `isActive` |
| `exams` | `id`, `subjectCode`, `subjectName`, `examDate`, `startTime`, `endTime`, `branch[]`, `semester` |
| `seating` | `examId`, `assignments[]` (seat, row, col, room, absent flag), `generatedAt` |
| `invigilations` | `id`, `examId`, `roomId`, `teacherId`, `dutyType`, `assignedAt` |
| `reports` | `id`, `examId`, `roomId`, `teacherId`, `message`, `status`, `createdAt` |

---

## WhatsApp chatbot (submodule)

`chatbot/chatbot-gemini-wp` is a **git submodule** tracking
[`MauryaAnurag/chatbot-gemini-wp`](https://github.com/MauryaAnurag/chatbot-gemini-wp).
It is a separate Node.js service — a WhatsApp bot built on `whatsapp-web.js` and Google
Gemini that answers student queries.

It is **not** started by `npm run dev`. To run it:

```bash
cd chatbot/chatbot-gemini-wp
npm install
# create its own .env with GEMINI_API_KEY and MONGODB_URI
npm start
```

Scan the QR code printed in the terminal to link a WhatsApp account. Session data is written
to `.wwebjs_auth/` and `.wwebjs_cache/`, both of which are gitignored.

---

## Deployment

The app is deployed on Vercel at <https://exam-hall-mate.vercel.app/>.

`server.ts` is written to serve both the API and the static frontend: it mounts the routers
under `/api`, serves `dist/` as static files, and falls back to `dist/index.html` for any
non-API path so that client-side routing works.

Set `MONGODB_URI` and `JWT_SECRET` in the Vercel project's environment variables —
the `.env` file is not deployed.

---

## Limitations and roadmap

These are open problems in the current codebase, listed so they are not rediscovered. Each one
is also the next item on the roadmap.

1. **The Reports feature is broken.** `services/reports.ts` calls `GET /api/reports` and
   `POST /api/reports/:id/resolve`, but there is no `routes/reportRoutes.ts` and `server.ts`
   never mounts `/api/reports`. Every request from the Reports page returns the SPA fallback
   instead of data. A reports router still needs to be written.

2. **`JWT_SECRET` has a hardcoded fallback.** Both `middleware/authMiddleware.ts` and
   `routes/authRoutes.ts` default to the literal string
   `'super-secret-key-change-this-in-production'` when the variable is unset. Because that
   value is public in this repository, any deployment missing `JWT_SECRET` can have valid
   admin tokens forged against it. Always set `JWT_SECRET` explicitly.

3. **`POST /api/auth/register` is unauthenticated.** Anyone who can reach the API can create
   a `SuperAdmin` account. The route should require an existing admin token, or be disabled
   outside of initial setup.

4. **`index.html` links a stylesheet that does not exist.** Line 163 references
   `/index.css`, which is not in the repository; Vite emits a build warning about it. Either
   add the file or remove the link.

5. **No code splitting.** The production bundle is ~860 kB (~253 kB gzipped) in a single
   chunk and Vite warns about it on every build. Route-level `React.lazy` would help.

6. **No `vercel.json` in the repository.** The build and routing behaviour depends on
   settings configured in the Vercel dashboard, which are not captured in version control.

7. **No automated tests yet.** The seating and invigilation algorithms are pure functions and
   are the natural first targets for a unit-test suite.

---

## Author

Built by [Shraddha](https://github.com/shraddha1727).
