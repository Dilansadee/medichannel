### 1.3 Technology stack

| Layer     | Technology                                            | Reason                                                                        |
|-----------|-------------------------------------------------------|-------------------------------------------------------------------------------|
| Frontend  | Next.js 16 (App Router, TypeScript, Tailwind CSS v4)  | Server components and route handlers keep the token out of browser JavaScript |
| Backend   | Spring Boot 4, Java, Spring Security, Spring Data JPA | Layered REST API with role checks and validation                              |
| Real time | Spring WebSocket with STOMP                           | Live queue, availability, chat and notifications                              |
| Database  | PostgreSQL on Neon                                    | Constraints enforce the booking rules inside the database                     |
| Hosting   | Vercel, Railway (Docker), Neon                        | Free tiers required by the assignment                                         |
