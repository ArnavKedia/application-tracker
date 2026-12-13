# Application Tracker

A full-stack MERN application for tracking internship and placement applications. Students often lose track of which companies they applied to, which stage each application is in and when deadlines fall. This app keeps all of that in one place.

## Features

- Add, view, edit and delete applications (company, role, status, applied date, deadline, link, notes)
- Status pipeline at the top of the page: live counts per status (a MongoDB aggregation) that double as one-click filters
- Search by company name (debounced) and filter by status
- Change an application's status directly from its row
- Deadline warnings ("Due in 2 days", "Overdue by 1 day") for applications still in progress
- Validation in the form and again on the server, with field-level error messages
- Clear error handling: an error banner if the server is unreachable, a JSON error for every API failure
- Automated API tests and a seed script with sample data

## Technologies

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose 8 |
| Backend | Node.js 18+, Express 4 |
| Frontend | React 18 (built with Vite) |
| Testing | Node's built-in test runner (`node:test`) |

No other frameworks or libraries are used beyond `cors`, `dotenv` and `nodemon`.

## Architecture

```
application-tracker/
├── client/                 React frontend
│   └── src/
│       ├── api/            all fetch calls and error handling
│       ├── components/     StatsPipeline, FilterBar, ApplicationList/Row/Form
│       ├── hooks/          useApplications (data loading), useDebounce
│       └── utils/          date helpers, form validation
├── server/                 Express API
│   ├── config/db.js        MongoDB connection
│   ├── models/             Mongoose schema and indexes
│   ├── controllers/        request handling and date rules
│   ├── routes/             URL definitions
│   ├── middleware/         error handler, id validation
│   ├── seed/               sample data and seed script
│   └── tests/              API tests
└── docs/                   database notes, Code0 log, screenshots
```

**Request flow:** a React component calls a function in `client/src/api/applications.js`, which sends an HTTP request. Vite forwards `/api` to Express in development. The route calls a controller, the controller uses the Mongoose model to read or write MongoDB, and any error goes through one error handler that returns `{ message, errors }`. The frontend shows that message and the per-field errors.

More detail on the schema, indexes and validation layers is in [docs/DATABASE.md](docs/DATABASE.md).

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Server and database status |
| GET | `/api/applications?status=&search=` | List, newest first, with optional filters |
| GET | `/api/applications/stats` | Count per status (aggregation) |
| GET | `/api/applications/:id` | One application |
| POST | `/api/applications` | Create |
| PUT | `/api/applications/:id` | Update (partial bodies allowed) |
| DELETE | `/api/applications/:id` | Delete |

Errors use the same shape everywhere: `{ "message": "...", "errors": { "field": "..." } }` with status 400, 404, 413 or 500.

## Setup and installation

**Prerequisites:** Node.js 18 or newer, Git, and MongoDB running locally (default `mongodb://127.0.0.1:27017`). A MongoDB Atlas connection string also works.

```bash
git clone https://github.com/<your-username>/application-tracker.git
cd application-tracker
npm run install:all
```

Create the server's environment file:

```bash
# macOS / Linux
cp server/.env.example server/.env
# Windows
copy server\.env.example server\.env
```

The defaults point to a local MongoDB. To use Atlas, replace `MONGO_URI` in `server/.env`.

## Running the application

```bash
npm run seed      # optional: loads 10 sample applications
npm run server    # terminal 1: API on http://localhost:5000
npm run client    # terminal 2: app on http://localhost:5173
```

Open http://localhost:5173.

## Running the tests

```bash
npm test
```

The tests start the real API and use a separate `application-tracker-test` database, so your own data is never touched. They cover every endpoint, filtering and search, the stats aggregation, validation rules, partial updates, the past-deadline edit rule, 404 and malformed-id handling, and malformed JSON.

In addition, I checked workflows manually in the browser, sent requests with Thunder Client and confirmed database changes in MongoDB Compass.

## Screenshots

| Dashboard | Validation errors |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Add form with errors](docs/screenshots/add-form-validation.png) |

| Filtered view | Data in MongoDB Compass |
|---|---|
| ![Filtered view](docs/screenshots/filtered-view.png) | ![Compass](docs/screenshots/compass-data.png) |

## AI development experience

I used the **Code0 VS Code extension** for understanding code, reviewing it and adding a test. The initial project scaffolding was drafted with Claude (Anthropic); I then reviewed the code and used Code0 on the activities below. I treated Code0's output as something to check, not to trust: each answer was compared with the source, the test suite, Thunder Client, Compass or the browser, and I kept its mistakes in the log.

Full details are in [docs/CODE0_LOG.md](docs/CODE0_LOG.md). Summary:

1. **Explaining `checkDates`:** Code0 explained the server's date rules and edge cases. I verified them against the code and the tests, and corrected its claim that invalid dates slip through (Mongoose rejects them).
2. **Comparing client and server validation:** Code0 listed matching and differing rules. I confirmed them side by side and with a real request, which showed that the API accepts a deadline of yesterday while the form does not.
3. **Adding a test:** Code0 found an untested case (a future `appliedDate` on update), but its test had bugs. I fixed them, confirmed the suite went from 31 to 32 passing, and confirmed the test fails when the rule is removed.
4. **Explaining the `ignore` flag in `useApplications`:** Code0 explained how it prevents stale search results. I confirmed the behaviour in the browser's Network tab.

## Known limitations

- Single user, no login. Authentication was left out of scope for this assessment.
- The API allows one day of slack on date rules to avoid rejecting a valid "today" for users in other time zones. As a result, the API accepts a deadline of yesterday while the form rejects it.
- `PUT` accepts partial updates, so it behaves like `PATCH`.
- The list is not paginated; it returns all applications.
- Dates are day-level and stored in UTC.
- `npm audit` reports advisories in the MongoDB driver bundled with Mongoose 8 (SRV, OIDC and shared-connection timeout cases that this local, unauthenticated setup does not use) and in development-only tooling (`nodemon`, Vite's `esbuild`). Fixing them requires major upgrades (Mongoose 9, a newer Vite), which are left for future work.
- No automated browser (end-to-end) tests; the frontend was tested manually.
- Runs locally only; no deployment.
