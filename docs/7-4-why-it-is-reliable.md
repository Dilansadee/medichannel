### 7.4 Why it is reliable

- The WebSocket message is only a signal. The page reloads the real data from the API, so the screen cannot show a number that disagrees with the database.

- Appointment numbers come from the database counter last_number and the unique constraint, not from the browser.

- If the WebSocket connection drops, normal page loads still show correct data.
