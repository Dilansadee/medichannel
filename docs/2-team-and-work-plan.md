## 2. Team and work plan

This was a group assignment, but the whole system was built by one student. The table shows the team as it actually worked.

| No. | Student name | Student ID   | GitHub username | Main responsibility                                                            |
|-----|--------------|--------------|-----------------|--------------------------------------------------------------------------------|
| 1   | Saliheen     | MMW/22/B2/17 | Dilansadee      | Everything: database, backend, frontend, deployment, testing and documentation |

Because there was one developer, the work was split into phases instead of between people. Each phase ended with something that could be run and tested before the next one began.

| Phase                     | Work                                                                                       | Result                                         |
|---------------------------|--------------------------------------------------------------------------------------------|------------------------------------------------|
| 1\. Design                | ERD, table constraints, API list, page list, repository                                    | database/schema.sql, ERD, empty projects       |
| 2\. Backend core          | Entities, repositories, services, Spring Security with JWT, BCrypt, AES-256-GCM converters | Secure REST API                                |
| 3\. Booking engine        | Sessions, appointment numbers, booking rules, cancellation, reception and payments         | Rules enforced in services and in the database |
| 4\. Frontend              | Next.js pages for every role, route handlers for login cookies                             | Working user interface                         |
| 5\. Real time             | STOMP WebSocket, live queue, live availability, chat, notifications                        | Pages update without refresh                   |
| 6\. Deployment            | Neon database, Railway API, Vercel frontend, CORS and environment variables                | Live URLs                                      |
| 7\. Testing and documents | Test cases with evidence, report, slides, demo                                             | Final submission                               |

The Git history on GitHub shows the order of the work. Commits were made after each working feature, and no secret was committed. All keys and passwords come from environment variables.
