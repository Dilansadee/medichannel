### 3.1 Request flow

1.  The browser sends a request to a Next.js route handler under /api/....

2.  The login route handler calls the API, receives a JWT, and stores it in an HTTP-only cookie named mc_token. A second readable cookie, mc_user, holds only the role, display name and the "must change password" flag so pages can choose a menu.

3.  A catch-all route handler /api/\[...path\] reads mc_token on the server and adds it as a Bearer token to the call to Spring Boot.

4.  Spring Security validates the token, checks the role for the URL, and the controller calls a service. The service uses repositories to read and write PostgreSQL.

5.  The response returns the same way. JSON errors have one consistent format.

Because the token sits in an HTTP-only cookie, JavaScript in the browser cannot read it during normal requests. This reduces the damage of a cross-site scripting attack.
