# MediChannel

Hospital channelling and appointment system for the IT404050 Full Stack Development assignment.
Patients book a physical or online consultation, follow the queue live and chat securely with the doctor.
Doctors run sessions, the manager runs the centre and the admin manages staff accounts.

## Live system

| Part | URL |
|---|---|
| Frontend (Vercel) | https://medichannel-navy.vercel.app |
| API (Railway) | https://medichannel-production.up.railway.app |
| API health check | https://medichannel-production.up.railway.app/actuator/health |
| Database | Neon PostgreSQL (Singapore) |

Test accounts for each role are given in the submission form (not in this repository).
The free Railway service may sleep when idle. Open the API health check a few minutes before using the system.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router, TypeScript, Tailwind CSS v4) |
| Backend | Spring Boot 4, Java, Spring Security, Spring Data JPA, WebSocket (STOMP) |
| Database | PostgreSQL (Neon) |
| Hosting | Vercel (frontend), Railway with Docker (API), Neon (database) |

## Repository layout

```
medichannel/
  backend/    Spring Boot REST API + WebSocket (Dockerfile included)
  frontend/   Next.js web application
  database/   schema.sql and ERD (erd.png)
```

## Architecture

```
Browser --> Next.js (Vercel)
              |  route handlers add the JWT from an HTTP-only cookie
              v
          Spring Boot API (Railway) --> PostgreSQL (Neon)
Browser <== STOMP WebSocket (/ws) ==> Spring Boot (live queue, availability, chat, notifications)
```

* The browser never sees the JWT in normal requests. It is stored in an HTTP-only cookie and Next.js route handlers forward it to the API.
* WebSocket connections receive a short-lived copy of the token from `/api/account/ws-token` so the STOMP CONNECT can be authenticated.

## Roles

| Role | Main features |
|---|---|
| Guest | Search doctors and sessions, live numbers left, notices, register, log in |
| CUSTOMER (patient) | Book physical/online appointments, live queue, cancel, online consultation chat, consultation summary, feedback, notifications |
| DOCTOR | Own sessions, start/end session, call next patient, complete / no-show, consultation notes, chat |
| MANAGER | Sessions (create, edit, delay, cancel), reception check-in and payment, notices, dashboard |
| ADMIN | Create and manage staff accounts, activate/deactivate/unlock users, audit log |

## Security summary

* Personal and medical data is encrypted in the database with AES-256-GCM (columns ending in `_enc`).
* HMAC-SHA256 hash columns (`_hash`) allow login, uniqueness and search on encrypted fields.
* Passwords are stored with BCrypt (cost 12).
* Stateless JWT authentication with role checks (`ROLE_ADMIN`, `ROLE_MANAGER`, `ROLE_DOCTOR`, `ROLE_CUSTOMER`) on every `/api/...` path.
* CORS allows only the frontend URL.
* Secrets come only from environment variables and are never committed.
* Append-only audit log (a database trigger blocks UPDATE and DELETE).

## Environment variables

### Backend (Railway / local)

| Name | Purpose |
|---|---|
| `DB_URL` | JDBC URL, e.g. `jdbc:postgresql://<host>/<db>?sslmode=require` |
| `DB_USERNAME` | Database user |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Base64 HMAC secret for signing tokens (256-bit or longer) |
| `ENCRYPTION_KEY` | Base64 256-bit AES key |
| `HASH_KEY` | Base64 key for HMAC-SHA256 hashes |
| `ADMIN_EMAIL` | Email of the seeded admin account |
| `ADMIN_PASSWORD` | Password of the seeded admin account |
| `APP_CORS_ORIGINS` | Allowed origin for the WebSocket endpoint (frontend URL) |
| `APP_CORS_ALLOWED_ORIGINS` | Allowed origin for REST CORS (frontend URL) |
| `PORT` | Server port (default 8080) |
| `JAVA_TOOL_OPTIONS` | Memory limits for free hosting, e.g. `-Xmx320m -XX:+UseSerialGC` |

### Frontend (Vercel / local `.env.local`)

| Name | Purpose |
|---|---|
| `BACKEND_URL` | Base URL of the API, e.g. `https://medichannel-production.up.railway.app` |
| `NEXT_PUBLIC_WS_URL` | WebSocket base URL, e.g. `wss://medichannel-production.up.railway.app` |

## Run locally

1. Create a PostgreSQL database and run `database/schema.sql`.
2. Insert at least one row in `specialisations` and `rooms` (needed to create doctors and physical sessions).
3. Backend:
   ```
   cd backend
   # set the environment variables listed above, then
   ./mvnw spring-boot:run
   ```
   The admin account is created on first start from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
4. Frontend:
   ```
   cd frontend
   npm install
   # .env.local
   # BACKEND_URL=http://localhost:8080
   # NEXT_PUBLIC_WS_URL=ws://localhost:8080
   npm run dev
   ```
5. Open http://localhost:3000.

## Deployment (free hosting)

1. **Database:** create a Neon project and run `database/schema.sql` in the SQL editor.
2. **API:** Railway, deploy from GitHub with root directory `backend` (uses the Dockerfile). Add the backend variables and generate a public domain.
3. **Frontend:** Vercel, root directory `frontend`, add `BACKEND_URL` and `NEXT_PUBLIC_WS_URL`.
4. Set `APP_CORS_ORIGINS` and `APP_CORS_ALLOWED_ORIGINS` on the API to the Vercel URL.

## Database


## Team and contributions

| Student | Student ID | GitHub account | Part |
|---|---|---|---|
| P.A.G. Madhumali | WCM/24/B2/05 | maduarachchi | UI and styling |
| R.M.B.M.B. Rathnayake | WCM/24/B2/08 | BawanthaRathnayake | Booking, sessions, check-in, payment |
| U.G.D.P.S.D. Jayarathna | WCM/24/B2/10 | Dilansadee | Security, caching, deployment |
| T.G.D. Gunarathna | WCM/24/B2/28 | Workaholic2001 | Database |
| K.H.A.N. Rathnayake | WCM/24/B2/40 | akarshaonline-newz | Frontend logic |

The implementation was committed from one GitHub account, Dilansadee (the repository owner). Each member's documentation and test cases for their own part are on a branch of their own, with an open pull request that is not merged, so the live system is not changed:

| Part | Branch | Pull request |
|---|---|---|
| Booking, sessions, check-in, payment | `part-Bawantha` | #3 |
| Database | `part-gunarathna` | #4 |
| Frontend logic | `part-akarsha` | #5 |
| UI and styling | `part-madu` | #6 |
| Security, caching, deployment | `part-dilan` | #7 |

Claude (Anthropic) was used as a coding and writing assistant. See section 13 of the report.

See `database/schema.sql` and `database/erd.png`. 13 tables: users, patients, specialisations, doctors, rooms, sessions, appointments, consultations, chat_messages, notifications, feedback, notices, audit_logs.
Business rules are enforced in the database where possible (no overlapping sessions for a doctor or room, appointment numbers unique per session and never reused, one active appointment per patient per session).
