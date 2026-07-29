# Email Sender Service

Express API that stores job-email reminders in MongoDB. Automatic cron delivery is disabled; trigger active recipients manually through the API or dashboard.

## Run locally

```bash
npm install
copy .env.example .env
npm start
```

Set MongoDB and SMTP values in Render. The web server starts immediately; while MongoDB reconnects, `/health` reports `starting` and API requests return `503` until the database is ready.

Batch sending is sequential with a 500 ms delay between recipients by default. Set `EMAIL_SEND_INTERVAL_MS` in the environment to match your SMTP provider's rate limit.

## Scheduled Sending

GitHub Actions runs `scripts/sendActiveEmails.js` at 10:00 AM IST on weekdays. Add `MONGODB_URI`, `MONGODB_DB`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM` as GitHub Actions secrets. The workflow fetches active recipients directly from MongoDB, uses the included resume files, waits 500 ms between sends, records delivery counts, and fails if any email fails.

## API

`companyName`, `recruiterName`, `isRemote`, and `isActive` are optional. `email` and `role` are required. `isActive` defaults to `true`; inactive recipients are excluded from the manual active-recipient sender. Set `resumeType` to `frontend` or `fullStack` to explicitly choose the attachment and email profile, independent of position.

```http
POST /api/jobs
Content-Type: application/json

{
  "email": "person@example.com",
  "role": "Backend Engineer",
  "companyName": "Acme",
  "recruiterName": "Anisha",
  "isRemote": false,
  "isActive": true,
  "resumeType": "frontend"
}
```

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/jobs` | Create a job reminder |
| `POST` | `/api/jobs/bulk` | Create multiple reminders |
| `POST` | `/api/jobs/send-now` | Send one reminder immediately without storing it |
| `GET` | `/api/jobs/send-active` | Start background delivery to every active saved recipient; no request body |
| `PATCH` | `/api/jobs/status` | Bulk update active status with `{ "ids": [...], "isActive": true }` |
| `GET` | `/api/jobs` | List job reminders |
| `GET` | `/api/jobs/:id` | Get one reminder |
| `PUT` | `/api/jobs/:id` | Replace a reminder (send `email`, `role`, optional `companyName`) |
| `DELETE` | `/api/jobs/:id` | Delete a reminder |
| `GET` | `/health` | Health and SMTP configuration status |

## Render

Create a Render Web Service with build command `npm install` and start command `npm start`. Add the variables from `.env.example` in Render's environment settings. Set `TIMEZONE=Asia/Kolkata` for 10:00 AM India time.

For multi-instance deployments, use a queue or a single worker for any future automated sending to avoid duplicate emails.

### Bulk create

```http
POST /api/jobs/bulk
Content-Type: application/json

{
  "jobs": [
    { "email": "first@example.com", "role": "Backend Engineer", "companyName": "Acme", "recruiterName": "Anisha" },
    { "email": "second@example.com", "position": "Frontend Engineer", "isRemote": true }
  ]
}
```

`role` and `position` are interchangeable. The API always returns the normalized `role` field.

### Send immediately

```http
POST /api/jobs/send-now
Content-Type: application/json

{ "email": "person@example.com", "position": "Backend Engineer", "companyName": "Acme", "recruiterName": "Anisha", "isRemote": false }
```

The service attaches `attachments/Deepesh Godhwani Frontend Latest Resume.pdf` for frontend, UI, and React roles. All other roles, including backend and full-stack positions, receive `attachments/Deepesh Godhwani Full stack developer Latest Resume.pdf`.

## Structure

- `src/routes/jobRoutes.js`: HTTP validation and CRUD routes
- `src/repositories/jobRepository.js`: MongoDB data access contract
- `src/services/emailService.js`: SMTP delivery and daily bulk delivery
- `src/services/schedulerService.js`: daily cron schedule
- `src/app.js`: Express application composition
- `src/server.js`: dependency wiring and process startup

The repository isolates MongoDB access from HTTP routes and email delivery, so it can be replaced without changing the API layer.
