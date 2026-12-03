### 5.2 Status codes

| Code             | Used when                                                                      |
|------------------|--------------------------------------------------------------------------------|
| 200 OK           | A read or an update succeeded                                                  |
| 201 Created      | A record was created (a booking, a session, a user)                            |
| 204 No Content   | An action with nothing to return (mark as read)                                |
| 400 Bad Request  | Bean Validation failed. The body lists each field and its message              |
| 401 Unauthorized | No token, an expired token or a wrong password                                 |
| 403 Forbidden    | The role or ownership check failed                                             |
| 404 Not Found    | The record does not exist                                                      |
| 409 Conflict     | A booking rule or constraint failed (full session, duplicate booking, overlap) |
