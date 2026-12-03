### 5.1 URL groups and access rules

| URL prefix              | Who may call it                        | Examples                                                                                                                                              |
|-------------------------|----------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| /api/auth/\*\*          | Everyone                               | Register as a patient, log in                                                                                                                         |
| /api/public/\*\*        | Everyone                               | GET /api/public/doctors, GET /api/public/sessions?doctorId=..., GET /api/public/doctors/{id}/feedback, notices                                        |
| /api/patient/\*\*       | CUSTOMER only                          | Book, list and cancel own appointments, give feedback, read own consultation                                                                          |
| /api/doctor/\*\*        | DOCTOR only                            | GET /api/doctor/sessions, GET /api/doctor/sessions/{id}/queue, start session, call next patient, complete or no-show, end session, write consultation |
| /api/manager/\*\*       | MANAGER and ADMIN                      | Sessions, reception check-in, payments, notices, dashboard and reports                                                                                |
| /api/admin/\*\*         | ADMIN only                             | Create managers and doctors, list users, activate, deactivate and unlock users, read the audit log                                                    |
| /api/account/\*\*       | Any logged-in user                     | POST /api/account/change-password, GET /api/account/ws-token                                                                                          |
| /api/notifications/\*\* | Any logged-in user                     | List and mark own notifications as read                                                                                                               |
| /api/chat/\*\*          | Patient and doctor of the consultation | Read and send chat messages                                                                                                                           |
| /actuator/health        | Everyone                               | Health check for hosting                                                                                                                              |

Ownership is checked in the services too. A patient can read only own appointments and consultation. A doctor can open only own sessions. A chat can be read only by the patient and the doctor of that consultation.
