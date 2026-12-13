# Database design

Database: `application-tracker` (MongoDB) · Collection: `applications` · Model: `server/models/Application.js`

| Field | Type | Rules |
|---|---|---|
| `company` | String | required, trimmed, max 100 characters |
| `role` | String | required, trimmed, max 100 characters |
| `status` | String | one of `Applied`, `OA`, `Interview`, `Offer`, `Rejected`; defaults to `Applied` |
| `appliedDate` | Date | defaults to today; cannot be in the future (checked in the controller) |
| `deadline` | Date or null | optional; cannot be in the past when created or changed (checked in the controller) |
| `link` | String | optional; empty or starts with `http://` or `https://` |
| `notes` | String | optional, max 500 characters |
| `createdAt`, `updatedAt` | Date | added automatically by Mongoose timestamps |

## Indexes

- `{ status: 1, createdAt: -1 }` supports "filter by status, newest first".
- `{ company: 1 }` supports the company search.

## Where validation happens

1. **Frontend** (`client/src/utils/validate.js`): instant feedback in the form.
2. **Schema** (`models/Application.js`): types, required fields, enum, lengths, link format.
3. **Controller** (`controllers/applicationController.js`): date rules that depend on today's date and on the existing record.
4. **Error middleware** (`middleware/errorHandler.js`): converts every failure into `{ message, errors }`.

## Dashboard query

`GET /api/applications/stats` runs this aggregation:

```js
Application.aggregate([
  { $group: { _id: '$status', count: { $sum: 1 } } },
  { $sort: { _id: 1 } },
]);
```

## Inspecting data in MongoDB Compass

Connect to `mongodb://127.0.0.1:27017`, open the `application-tracker` database, then the `applications` collection. After any API call or UI action, refresh Compass to confirm the document was created, changed or removed.

## Sample data

`npm run seed` (from the project root) replaces the collection contents with 10 sample applications. It refuses to run when `NODE_ENV=production`.
