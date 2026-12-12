# Frontend logic

Draft prepared with assistance (see report section 13 for the tools used).

## 1. What this part does
This part covers three pieces of the Next.js frontend logic:
- The login page
- The notification bell in the header
- The chat box used inside a consultation

## 2. Login page (app/login/page.tsx)
- It is a client component. It keeps the email, password, error and loading values in React state.
- On submit it sends a POST request to /api/auth/login with the email and password as JSON.
- If the server answers with an error, the page shows the server's message, or "Login failed. Please try again." when there is none.
- If the login works, the page moves to /portal and refreshes.
- While the request is running the button is disabled and shows "Signing in...".
- A link to /register lets a new patient create an account.

## 3. Notification bell (components/NotificationBell.tsx)
- It reads the number of unread notifications from /api/notifications/unread-count.
- It reloads the number every 60 seconds.
- It also subscribes to the live channel /user/queue/notifications, so the number reloads as soon as the server pushes a notification.
- A red badge with the number is shown when it is above zero. The bell links to the /notifications page.
- When the component is removed, it clears its timers and unsubscribes.

## 4. Chat box (components/ChatBox.tsx)
- It receives the consultation id and the role of the current user.
- It loads the messages from /api/chat/{consultationId}/messages, and reloads them every 10 seconds.
- It also subscribes to the live channel /user/queue/chat, so new messages appear without waiting for the timer.
- A message is sent with a POST request to /api/chat/{consultationId} with the text as JSON. The text is trimmed, empty messages are not sent, and the input is limited to 1000 characters.
- Messages sent by the current role are shown on the right in teal. Other messages are shown on the left in grey.
- The list scrolls to the newest message. If sending fails, the server's message is shown in red.

## 5. Files I read
- frontend/app/login/page.tsx
- frontend/components/NotificationBell.tsx
- frontend/components/ChatBox.tsx
