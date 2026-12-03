## 3. System architecture

MediChannel has three deployed parts: a Next.js frontend, a Spring Boot API with WebSockets, and a PostgreSQL database. The browser talks only to the frontend for normal requests. The frontend talks to the API.
