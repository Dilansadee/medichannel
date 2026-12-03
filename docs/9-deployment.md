## 9. Deployment

MediChannel runs on three free-tier services, each deployed automatically from the GitHub repository Dilansadee/medichannel (private).

**9.1 Database (Neon).** A PostgreSQL project was created and database/schema.sql was run in the Neon SQL Editor. The connection uses sslmode=require. Seed data (specialisations and rooms) was inserted with SQL because the public API has no endpoint for them.

**9.2 Backend (Railway).** A new project was created from the GitHub repository with the Root Directory set to backend. Railway builds the Dockerfile in that folder. The first build failed because the Dockerfile was inside src and the Root Directory was not set; moving the Dockerfile to the backend root and setting the Root Directory fixed it. Environment variables are stored only in Railway (never in Git): DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET, ENCRYPTION_KEY, HASH_KEY, ADMIN_EMAIL, ADMIN_PASSWORD, JAVA_TOOL_OPTIONS (-Xmx320m -XX:+UseSerialGC to fit the free memory limit), APP_CORS_ORIGINS and APP_CORS_ALLOWED_ORIGINS. The health check is /actuator/health, which returns {"status":"UP"}.

**9.3 Frontend (Vercel).** The repository was imported with the Root Directory set to frontend; the framework is detected as Next.js. The API address is supplied through an environment variable pointing to the Railway URL. Every push to the main branch redeploys the site.

**9.4 Problems met during deployment.**

| Problem                              | Cause                                          | Fix                                                                      |
|--------------------------------------|------------------------------------------------|--------------------------------------------------------------------------|
| Railway build failed                 | Dockerfile in wrong folder, no Root Directory  | Moved Dockerfile, set Root Directory to backend                          |
| Browser could not open the WebSocket | Two separate CORS properties; only one was set | Set both APP_CORS_ORIGINS and APP_CORS_ALLOWED_ORIGINS to the Vercel URL |
| Doctor page did not update live      | LiveRefresh component missing on that page     | Added it, subscribed to the session topic                                |
| Registration returned 400            | NIC and phone failed validation                | Used a 12-digit NIC and a valid phone number                             |
| "Specialisation not found"           | Empty table on the live database               | Seeded specialisations and rooms                                         |

**9.5 Live addresses.** Frontend: https://medichannel-navy.vercel.app. API: https://medichannel-production.up.railway.app. Because the free Railway plan can sleep, the API is opened a few minutes before any demonstration.
