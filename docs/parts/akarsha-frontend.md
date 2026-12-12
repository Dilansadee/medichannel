# Frontend logic

Draft prepared with assistance (see report section 13 for the tools used).

## 1. What this part does
This part covers these pieces of the Next.js frontend logic:
- The login page and the patient registration page
- The notification bell in the header
- The chat box used inside a consultation
- The live refresh connection (WebSocket)
- The admin users page

## 2. Login page (app/login/page.tsx)
- It is a client component. It keeps the email, password, error and loading values in React state.
- On submit it sends a POST request to /api/auth/login with the email and password as JSON.
- If the server answers with an error, the page shows the server's message, or "Login failed. Please try again." when there is none.
- If the login works, the page moves to /portal and refreshes.
- While the request is running the button is disabled and shows "Signing in...".
- A link to /register lets a new patient create an account.

## 3. Registration page (app/register/page.tsx)
- It is a client component with a form for patient registration. The fields are full name, NIC, date of birth, gender (male or female), phone, email, address, password and confirm password.
- The password fields must be at least 8 characters.
- Before sending, the page checks that the two passwords match. If not, it shows "Passwords do not match." and sends nothing. The confirm value is removed from the data before it is sent.
- It sends a POST request to /api/auth/register with the form data as JSON.
- If the server answers with an error, the page shows the server's message, or "Registration failed.".
- If registration works, the page moves to /login?registered=1.
- While the request is running the button is disabled and shows "Creating...".

## 4. Live refresh (lib/live.ts)
- The function subscribeLive uses a STOMP WebSocket client (@stomp/stompjs).
- The server address comes from NEXT_PUBLIC_WS_URL, with ws://localhost:8080 as the default.
- It tries two paths in turn, /ws and /ws/websocket. If a connection fails before it has connected, it tries the other path on the next attempt.
- Before each connection it fetches a token from /api/account/ws-token and sends it as a Bearer authorization header. If the token cannot be fetched, it connects without one.
- It reconnects after 3 seconds if the connection drops.
- When connected, it subscribes to the topics it was given and calls the given function for each message.
- It returns a function that closes the connection.

## 5. Notification bell (components/NotificationBell.tsx)
- It reads the number of unread notifications from /api/notifications/unread-count.
- It reloads the number every 60 seconds.
- It also uses subscribeLive on /user/queue/notifications, so the number reloads as soon as the server pushes a notification.
- A red badge with the number is shown when it is above zero. The bell links to the /notifications page.
- When the component is removed, it clears its timers and unsubscribes.

## 6. Chat box (components/ChatBox.tsx)
- It receives the consultation id and the role of the current user.
- It loads the messages from /api/chat/{consultationId}/messages, and reloads them every 10 seconds.
- It also uses subscribeLive on /user/queue/chat, so new messages appear without waiting for the timer.
- A message is sent with a POST request to /api/chat/{consultationId} with the text as JSON. The text is trimmed, empty messages are not sent, and the input is limited to 1000 characters.
- Messages sent by the current role are shown on the right in teal. Other messages are shown on the left in grey.
- The list scrolls to the newest message. If sending fails, the server's message is shown in red.

## 7. Admin users page (app/admin/page.tsx)
- It is a server component. It reads the logged-in user first.
- If nobody is logged in, it redirects to /login. If the user is not an ADMIN, it redirects to /portal.
- It loads the list of users from /api/admin/users. Each user has an id, email, role, name, and the flags active, locked and mustChangePassword. If the request fails, an empty list is used.
- It shows the users in a table (the UserTable component).
- It has buttons to Create staff (/admin/create), the Audit log (/admin/audit) and the Manager view (/manager).

## 8. Files I read
- frontend/app/login/page.tsx
- frontend/app/register/page.tsx
- frontend/app/admin/page.tsx
- frontend/lib/live.ts
- frontend/components/NotificationBell.tsx
- frontend/components/ChatBox.tsx
