# TenderTrack — Tender & Document Status Tracker

A MERN-stack (MongoDB, Express.js, React.js, Node.js) web application for companies that bid on tenders.
It tracks every tender, the documents each tender needs, their deadlines, and an approval workflow —
so no deadline is missed and everyone can see what is pending.

---

## 1. Quick start (5 minutes)

**Requirements:** Node.js 20 or newer.

```bash
cd TenderTrack
npm run install-all     # installs root, server and client packages
npm run dev             # starts API (http://localhost:5000) + React app (http://localhost:3000)
```

Open **http://localhost:3000** and click **Admin** or **Team Member** under "Demo accounts".

> Without a `MONGO_URI`, the server starts a temporary in-memory MongoDB and loads demo data
> automatically (data resets on restart). The very first run downloads a MongoDB server binary once
> (about 90 MB), so it can take a minute. With Atlas there is no download.

### Using a real database (MongoDB Atlas — free)

1. Create a free cluster at <https://www.mongodb.com/atlas>, add a database user, and allow your IP.
2. Copy `server/.env.example` to `server/.env` and fill in `MONGO_URI` and `JWT_SECRET`.
3. Load the demo data once: `npm run seed`
4. `npm run dev`

### Demo accounts (created by the seed script)

| Role | Email | Password |
|---|---|---|
| Admin (reviewer) | admin@tendertrack.com | admin123 |
| Team member | rahul@tendertrack.com | user123 |
| Team member | sneha@tendertrack.com / arjun@tendertrack.com | user123 |

On a brand-new empty database, **the first account you register becomes the admin**.

---

## 2. Features

- **Secure login** — bcrypt-hashed passwords, JWT stored in an httpOnly cookie, role-based access (Admin / Team member)
- **Tenders** — create, edit, assign team members, search, filter, sort, card or table view, pagination
- **Documents** — upload PDF/JPG/PNG (drag & drop, max 5 MB), in-browser preview, download, replace
- **Approval workflow** — Pending → Submitted → Under Review → Approved / Rejected (with reason) — rules enforced on the server
- **Deadline intelligence** — countdown chips, colour-coded urgency (Overdue / Critical / Warning / Safe), "At risk" tenders
- **Dashboard** — summary cards, submission pipeline chart, document status donut, upcoming deadlines, value by category, win rate
- **Review queue** for admins with one-click Start review / Approve / Reject
- **Deadline calendar** — month view of tender and document deadlines
- **Notifications** — bell with unread count (status changes, assignments, reminders)
- **Daily reminders** — automatic job at 08:00 for documents due in 7, 3, 1 days and overdue (email + in-app)
- **Activity log** — permanent audit trail of who changed what and when
- **User management** — admin can change roles and deactivate accounts
- **Profile** — edit name/department, change password
- Responsive (works on mobile), loading skeletons, empty states, toasts, confirm dialogs

---

## 3. Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, **Mantis Free React admin template** (Material UI 9), React Router 7, SWR, Formik + Yup, MUI X Charts |
| Backend | Node.js, Express 5, Mongoose 9, JWT, bcryptjs, Multer, Zod, Helmet, express-rate-limit, node-cron, Nodemailer |
| Database | MongoDB (Atlas in production, in-memory for quick demos) |

UI template: [Mantis Free React Admin Template](https://github.com/codedthemes/mantis-free-react-admin-template) by CodedThemes (MIT license — see `client/LICENSE-mantis`).

---

## 4. Folder structure

```
TenderTrack/
├── package.json              ← root scripts (install-all, dev, build, start)
├── server/                   ← Express API
│   ├── server.js             ← app setup, security middleware, starts cron job
│   ├── seed.js               ← demo data (+ sample PDF files)
│   ├── config/               ← db.js (MongoDB connection), constants.js
│   ├── models/               ← User, Tender, Document, ActivityLog, Notification
│   ├── controllers/          ← auth, tender, document, dashboard, misc (activity/notifications/users)
│   ├── routes/index.js       ← every API route in one place
│   ├── middleware/           ← auth (protect/authorize), upload (multer), validate (zod), sanitize, error
│   ├── utils/                ← statusMachine, urgency, access, validators, notify, mailer, logActivity
│   ├── jobs/reminderJob.js   ← daily deadline reminders
│   └── uploads/              ← uploaded files (not committed to git)
└── client/                   ← React app (Mantis template)
    └── src/
        ├── api/client.js     ← axios instance + SWR fetcher
        ├── contexts/         ← AuthContext, SnackbarContext (toasts)
        ├── routes/           ← MainRoutes, LoginRoutes, guards (RequireAuth / AdminOnly)
        ├── menu-items/       ← sidebar menu
        ├── layout/Dashboard/ ← template layout: sidebar, header (search, notifications, profile)
        ├── components/       ← template components + shared/ (StatusChip, DeadlineChip, FileDropzone…)
        ├── sections/         ← page pieces: tenders/, documents/, dashboard/, activity/, auth/
        └── pages/            ← dashboard, tenders, documents, review, calendar, users, activity, profile
```

---

## 5. Week-by-week build plan

The project is organised so each week ends with something that runs and can be demonstrated.

### Week 1 — Backend API
| Built | Files |
|---|---|
| Express server, security middleware, MongoDB connection | `server.js`, `config/db.js` |
| 5 Mongoose models with indexes | `models/*` |
| Register / login / logout with JWT cookie, role middleware | `controllers/authController.js`, `middleware/auth.js` |
| Tender CRUD with search, filter, sort, pagination | `controllers/tenderController.js` |
| Document CRUD + file upload (Multer) + secure download | `controllers/documentController.js`, `middleware/upload.js` |
| Status workflow (state machine) | `utils/statusMachine.js` |
| Input validation (Zod) and central error handling | `utils/validators.js`, `middleware/validate.js`, `middleware/error.js` |
| Seed data | `seed.js` |

**Demo:** test every endpoint with Postman/Thunder Client.

### Week 2 — Frontend foundation (Mantis template)
| Built | Files |
|---|---|
| Template set-up, branding (logo, menu, footer), API proxy | `vite.config.mjs`, `components/logo/*`, `menu-items/*` |
| Auth context, login/register wired to API, protected routes | `contexts/AuthContext.jsx`, `sections/auth/*`, `routes/guards.jsx` |
| Tender list (cards + table, filters in URL) | `pages/tenders/TenderList.jsx`, `sections/tenders/*` |
| Tender detail with documents table, add/edit/upload/preview | `pages/tenders/TenderDetail.jsx`, `sections/documents/*` |

**Demo:** log in, create a tender, add documents with files.

### Week 3 — Workflow, dashboard and admin
| Built | Files |
|---|---|
| Dashboard with charts (single MongoDB `$facet` aggregation) | `controllers/dashboardController.js`, `pages/dashboard`, `sections/dashboard/*` |
| Review queue: start review / approve / reject with reason | `pages/review/ReviewQueue.jsx`, `sections/documents/RejectDialog.jsx` |
| All-documents page with quick tabs (Due this week, Overdue…) | `pages/documents/DocumentList.jsx` |
| Activity log (audit trail) | `utils/logActivity.js`, `pages/activity`, `sections/activity/*` |
| User management | `pages/users/UserList.jsx` |

**Demo:** full flow — user submits, admin approves/rejects, tender becomes "ready to submit".

### Week 4 — Extras, polish and deployment
| Built | Files |
|---|---|
| Notifications bell (live, every 30 s) | `layout/Dashboard/Header/HeaderContent/Notification.jsx`, `utils/notify.js` |
| Daily reminder job (cron + email) | `jobs/reminderJob.js`, `utils/mailer.js` |
| Deadline calendar | `pages/calendar/DeadlineCalendar.jsx` |
| Profile + change password, 404 page | `pages/profile/Profile.jsx`, `pages/NotFound.jsx` |
| Production build served by Express, deployment | `package.json` (root), section 8 below |

**Demo:** final presentation — use the demo accounts and the flow in section 9.

---

## 6. Business rules (the "logic" of the app)

1. **Document workflow** (`server/utils/statusMachine.js`)

   ```
   Pending ──(user)──► Submitted ──(admin)──► Under Review ──(admin)──► Approved
      ▲                    │                                   └──(admin)──► Rejected
      └──── withdraw ──────┘                                                   │
      └─────────────── upload a corrected file ◄───────────────────────────────┘
   ```
   - A document cannot be submitted without a file.
   - Only an admin can review, approve or reject. Rejection needs a reason (min. 5 characters).
   - The file is locked once submitted. Re-uploading after a rejection sends it back to Pending automatically.

2. **Tender workflow:** Draft → In Progress (automatic when the first document is added) → Submitted → Won / Lost (admin only).
   A tender can be marked **Submitted only when every document is Approved**. After that, all its documents are locked.

3. **Deadlines:** a document deadline cannot be after its tender's submission deadline.
   Urgency = Overdue (past) · Critical (≤ 3 days) · Warning (≤ 7 days) · Safe · Done.

4. **At risk:** an open tender is "At risk" if any document is overdue, its deadline has passed, it is ≤ 3 days away with unapproved documents, or ≤ 7 days away with no documents at all.

5. **Access control:** team members only see tenders they created or are assigned to (others get 404, not 403, so IDs can't be probed). Admins see everything. There must always be at least one active admin.

6. **Reminders:** each threshold (7, 3, 1 days, overdue) is sent **once** per document — tracked in `remindersSent`. Changing the deadline resets them.

---

## 7. API reference

All routes are prefixed with `/api`. Everything except auth needs the login cookie.

| Method | Route | Who | Purpose |
|---|---|---|---|
| POST | `/auth/register` · `/auth/login` · `/auth/logout` | public | Account & session |
| GET / PATCH | `/auth/me` | logged in | Current user / update profile or password |
| GET / POST | `/tenders` | logged in | List (`search, status, category, sort, page, limit, from, to`) / create |
| GET | `/tenders/options` | logged in | Short list for dropdowns |
| GET / PUT / DELETE | `/tenders/:id` | owner, assignee, admin | Detail (with documents) / edit / delete |
| PATCH | `/tenders/:id/status` | role-checked | Change tender status |
| POST | `/tenders/:id/documents` | owner, assignee, admin | Add document (multipart, optional `file`) |
| GET | `/documents` | logged in | List (`status, type, tender, search, due=week\|overdue, from, to`) |
| PUT | `/documents/:id` | access-checked | Edit name / type / deadline |
| PUT / GET | `/documents/:id/file` | access-checked | Upload or replace / view or download (`?download=1`) |
| PATCH | `/documents/:id/status` | role-checked | Move in the workflow (`{ status, remarks }`) |
| DELETE | `/documents/:id` | access-checked | Delete document and file |
| GET | `/dashboard/stats` | logged in | All dashboard numbers |
| GET | `/activity` | logged in | Audit trail (`tender`, `page`) |
| GET / PATCH | `/notifications`, `/notifications/:id/read`, `/notifications/read-all` | logged in | Bell menu |
| GET | `/users/options` | logged in | People for "assign to" |
| GET / PATCH | `/users`, `/users/:id` | admin | Manage users |
| POST | `/admin/run-reminders` | admin | Run the reminder job now (for demos) |

---

## 8. Deployment (one service on Render — free)

The Express server also serves the built React app, so only **one** deployment is needed.

1. Push the project to GitHub (the `.gitignore` already excludes `node_modules`, `.env`, uploads).
2. On <https://render.com> → **New Web Service** → connect the repo.
3. **Build command:** `npm run build`  **Start command:** `npm start`
4. **Environment variables:** `MONGO_URI` (Atlas), `JWT_SECRET` (long random string), `NODE_ENV=production`.
5. After the first deploy, run `npm run seed` once locally with the same `MONGO_URI` to load demo data.

> Note: Render's free disk is temporary — uploaded files disappear when the service restarts.
> That is fine for a college demo; a real product would store files in Cloudinary or S3.

---

## 9. Presentation / viva guide

**Suggested demo flow (5 minutes)**
1. Log in as **Team member** → dashboard: cards, pipeline chart, overdue documents.
2. Tenders → **New Tender** → assign a teammate → add a document with a PDF → **Submit**.
3. Try submitting without a file / approving as a user → the API refuses (rules are on the server).
4. Log out → log in as **Admin** → bell shows "waiting for review" → Review Queue → **Start review** → **Reject** with a reason.
5. Log back in as the user → notification → upload a fix → admin approves → tender shows "Ready to submit" → **Submit Tender** → documents lock.
6. Show the Activity Log and the Calendar.

**Likely viva questions**

| Question | Answer |
|---|---|
| Why MongoDB? | Tender and document records are document-shaped JSON; flexible schema; aggregation pipeline for the dashboard. |
| Where is the JWT stored and why? | In an **httpOnly** cookie — JavaScript can't read it, which protects against XSS token theft. |
| How are passwords stored? | bcrypt hash with salt (10 rounds) — never plain text; `select: false` keeps it out of queries. |
| How do you stop a user approving their own document? | The server's state machine checks the role for every status change (`utils/statusMachine.js`); the UI only hides buttons. |
| How is the dashboard fast? | One `$facet` aggregation computes every number in a single database round-trip; indexes on `deadline + status`. |
| How do you prevent NoSQL injection? | Body sanitiser strips `$` keys, Zod validates every input, query params are always cast to strings. |
| How are uploads secured? | Type + size checked (Multer), random file names on disk, files streamed only through an access-checked route — never a public URL. |
| What happens if the server is down at 8 AM? | Reminders are threshold-based, so the next run still sends the right one, and `remindersSent` prevents duplicates. |
| What is SWR? | A React data-fetching library: caching, background refresh, loading states — e.g. the notification bell polls every 30 s. |
