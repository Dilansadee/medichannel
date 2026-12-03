### 3.2 Backend layers

| Layer      | Package    | Job                                                                                       |
|------------|------------|-------------------------------------------------------------------------------------------|
| Controller | controller | Maps URLs to methods, validates input with Bean Validation, returns DTOs and status codes |
| Service    | service    | Business rules: booking, numbering, cancellation, payments, notifications                 |
| Repository | repository | Spring Data JPA access to 13 tables                                                       |
| Entity     | entity     | JPA classes, with AES-256-GCM converters on sensitive fields                              |
| DTO        | dto        | Request and response shapes, so entities are never exposed                                |
| Config     | config     | Security, WebSocket, CORS, cache headers, admin seeding, audit                            |

A global exception handler turns validation errors, missing records, permission failures and conflicts into JSON with the status codes 400, 401, 403, 404 and 409.
