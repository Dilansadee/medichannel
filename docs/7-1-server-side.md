### 7.1 Server side

WebSocketConfig registers the /ws endpoint and a simple in-memory message broker. The broker serves two destination prefixes, /topic for messages sent to everyone who subscribes and /queue for messages sent to one user (/user/queue/...). Allowed origins come from APP_CORS_ORIGINS, so only the frontend URL may connect.

When the client opens the connection it sends the JWT in the STOMP CONNECT header Authorization: Bearer .... A channel interceptor decodes the token and sets the user, so private destinations reach the right person. A client without a token can still subscribe to the public topics, but not to private ones.

The services publish a message after the database change is saved. A booking, a cancellation, a delay or a call-next action therefore always updates the database first and then tells the clients.
