### 7.2 Topics

| Destination               | Type               | Who listens                                                                            | Sent when                                                                                             |
|---------------------------|--------------------|----------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| /topic/availability       | Public             | Pages that show seats left (home, doctor page)                                         | A booking or cancellation changes the numbers left                                                    |
| /topic/sessions/{id}      | Public per session | The doctor's session page, the patient's appointments page, the manager's session page | The session starts, a patient is called, a status changes, the session is delayed, cancelled or ended |
| /user/queue/notifications | Private            | The logged-in user                                                                     | A notification is created for that user (for example, a cancelled session)                            |
| /user/queue/chat          | Private            | Patient and doctor of a consultation                                                   | A chat message is sent                                                                                |
