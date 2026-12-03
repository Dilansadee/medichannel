### 6.6 CORS, secrets and headers

- CORS allows only the frontend URL, set by APP_CORS_ALLOWED_ORIGINS. The WebSocket endpoint has its own list in APP_CORS_ORIGINS.

- The JWT secret, encryption key, hash key, database password and admin password come only from environment variables. They are not committed to GitHub.

- All traffic uses HTTPS and wss:// on the live system.

- The database connection requires SSL (sslmode=require).

- Entities are never returned directly. DTOs return only the fields a role is allowed to see.
