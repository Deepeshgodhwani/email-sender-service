# Email Sender Service

Express API that stores job-email reminders in MongoDB and sends one email per job every day at 10:00 AM.

## Run locally

```bash
npm install
copy .env.example .env
npm start
```

Set the MongoDB URI and SMTP values in `.env`. MongoDB is required for startup. The service will start without SMTP configuration, but scheduled sends are skipped and logged until it is configured.

## API

`companyName`, `recruiterName`, and `isRemote` are optional. `email` and `role` are required. Send `isRemote: true` to omit "Open to relocate" from the subject.

```http
POST /api/jobs
Content-Type: application/json

{
  "email": "person@example.com",
  "role": "Backend Engineer",
  "companyName": "Acme",
  "recruiterName": "Anisha",
  "isRemote": false
}
```

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/jobs` | Create a job reminder |
| `POST` | `/api/jobs/bulk` | Create multiple reminders |
| `POST` | `/api/jobs/send-now` | Send one reminder immediately without storing it |
| `GET` | `/api/jobs` | List job reminders |
| `GET` | `/api/jobs/:id` | Get one reminder |
| `PUT` | `/api/jobs/:id` | Replace a reminder (send `email`, `role`, optional `companyName`) |
| `DELETE` | `/api/jobs/:id` | Delete a reminder |
| `GET` | `/health` | Health and SMTP configuration status |

## Render

Create a Render Web Service with build command `npm install` and start command `npm start`. Add the variables from `.env.example` in Render's environment settings. Set `TIMEZONE=Asia/Kolkata` for 10:00 AM India time.

Keep one web instance because each instance runs its own scheduler. For multi-instance deployments, run the scheduler as a single dedicated worker or use a queue to avoid duplicate sends.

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
