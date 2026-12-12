# Security, caching and deployment

## 1. What this part does
This part covers how MediChannel protects its data, how it speeds up repeated requests with a cache, and how the three parts of the system are deployed.

## 2. Protecting personal data
- Sensitive values such as a patient's name, NIC, date of birth, phone, address and the reason for a visit are stored encrypted with AES-256-GCM (columns ending in _enc).
- To search for an exact value (for example a NIC) without storing it readably, the system stores an HMAC of it (columns ending in _hash).
- Passwords are stored as BCrypt hashes. The system never stores a password as plain text.
- The keys are kept outside the repository, as environment settings on the hosting services. No key or password is committed to GitHub.

## 3. Login and sessions
- After a successful login the backend issues a JWT. It is kept in an HTTP-only cookie, so the page's JavaScript cannot read it.
- The accounts have roles (patient, doctor, manager, admin) and each page and request is checked against the role.
- An account is locked after repeated failed logins.

## 4. Audit log
The audit_logs table is append-only. A database trigger stops any update or delete of its rows, so recorded actions cannot be changed afterwards.

## 5. Cache
- The backend uses a Caffeine cache with a lifetime of 60 seconds for data that is read often.
- When the data changes, the cached copy is removed (@CacheEvict), so users do not see old data.
- A filter (CacheHeaderFilter) sets the cache headers of the responses.

## 6. Deployment
- Frontend (Next.js): Vercel, deployed from the main branch. Live at https://medichannel-navy.vercel.app
- Backend (Spring Boot): Railway. Health check: https://medichannel-production.up.railway.app/actuator/health
- Database (PostgreSQL): Neon.
- The frontend sends its requests to the backend through its own /api routes. The WebSocket address is set by an environment setting.

## 7. Files
Backend, package com.exacom.medichannelmple.backend:
- config: SecurityConfig, CacheConfig, CacheHeaderFilter, WebSocketConfig
- crypto: the encryption and hashing classes
- service: AuthService, AuditService
- entity: AuditLog
