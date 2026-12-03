### 6.4 Authentication with JWT in an HTTP-only cookie

At login the API signs a JWT (HS256) that holds the user id and the role. Spring Security runs as a stateless resource server: no server session exists, and every request must carry a valid token. The Next.js server stores the token in an HTTP-only cookie, which browser scripts cannot read. CSRF protection is switched off in Spring because the API itself accepts only the Bearer header, never a cookie.
