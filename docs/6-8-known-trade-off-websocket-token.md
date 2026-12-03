### 6.8 Known trade-off: WebSocket token

The browser must send a token when it opens the STOMP connection, but the main token is hidden in an HTTP-only cookie. The endpoint GET /api/account/ws-token therefore returns the token to JavaScript for that purpose only. This means the token is visible to browser scripts during a live session, which weakens the HTTP-only protection. A safer design is a separate short-lived WebSocket ticket. This was not built because of the time limit, and it is listed under improvements in section 11.
