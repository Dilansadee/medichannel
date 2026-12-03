### 3.3 Frontend structure

The frontend uses the Next.js App Router. Public pages (home, doctors, doctor detail, session, login, register) are server components that fetch public data. Role pages live under /patient, /doctor, /manager and /admin. Each role page checks the role on the server and redirects other roles. Small client components handle forms, the notification bell, chat and live refresh.
