## 10. Test cases

All tests were run on the deployed system. "Pass" means the test was run and the result matched the expected result. "Not run" means the test was planned but not run before submission. Evidence figures are in section 8.

| ID   | Area         | Test                                                           | Expected result                                   | Result  | Evidence            |
|------|--------------|----------------------------------------------------------------|---------------------------------------------------|---------|---------------------|
| T-01 | Auth         | Admin logs in with correct credentials                         | Admin portal opens                                | Pass    | S-14                |
| T-02 | Auth         | Manager logs in                                                | Manager dashboard opens                           | Pass    | S-10                |
| T-03 | Auth         | Doctor logs in                                                 | Doctor sessions page opens                        | Pass    | S-07                |
| T-04 | Auth         | Patient logs in                                                | Patient pages open                                | Pass    | S-06                |
| T-05 | Auth         | Login with wrong password                                      | Error message, no session cookie                  | Pass    | T-05 figure         |
| T-06 | Auth         | Patient registers with valid data                              | Account created, can log in                       | Pass    | S-03                |
| T-07 | Auth         | Register with invalid NIC or phone                             | Validation error (400)                            | Pass    | Note in section 9.4 |
| T-08 | Auth         | Register with an existing email                                | Rejected as duplicate                             | Not run |                     |
| T-09 | Auth         | Logout                                                         | Cookie cleared, protected pages redirect to login | Not run |                     |
| T-10 | Booking      | Search doctors on home page                                    | Doctors with sessions listed                      | Pass    | S-01                |
| T-11 | Booking      | Book a physical session                                        | Appointment number and reference shown            | Pass    | S-05                |
| T-12 | Booking      | Book an online session                                         | Appointment created for the online session        | Pass    | S-05                |
| T-13 | Booking      | Seats left drops after a booking, without refresh              | Number updates live on the doctor page            | Pass    | S-04                |
| T-14 | Booking      | Same patient books the same session twice                      | Second booking rejected                           | Pass    | T-14 figure         |
| T-15 | Booking      | Book a full session                                            | Rejected, no seat                                 | Not run |                     |
| T-16 | Booking      | Patient cancels own appointment                                | Status changes, seat freed                        | Not run |                     |
| T-17 | Access       | Patient opens a manager page in the browser                    | Blocked, redirected                               | Pass    | T09 figure (T-17)   |
| T-18 | Access       | Patient calls a manager API URL                                | HTTP 403                                          | Pass    | T10-manager-api-403 |
| T-19 | Access       | No token calls a protected API                                 | HTTP 401 or 403                                   | Pass    | T-19 figure         |
| T-20 | Access       | Doctor opens an admin page                                     | Blocked                                           | Not run |                     |
| T-21 | Queue        | Doctor starts a session                                        | Status becomes started                            | Pass    | S-07                |
| T-22 | Queue        | Doctor presses Call next patient                               | Now serving moves to the next number              | Pass    | S-07                |
| T-23 | Queue        | Patient screen shows the new number in a second browser        | Updates live, no refresh                          | Pass    | S-06                |
| T-24 | Queue        | Doctor page updates after Call next                            | Queue table refreshes live                        | Not run |                     |
| T-25 | Queue        | Doctor completes a patient                                     | Appointment marked completed                      | Pass    | S-07                |
| T-26 | Chat         | Doctor and patient exchange messages in an online consultation | Messages appear on both sides                     | Pass    | S-08                |
| T-27 | Security     | Query appointment or patient rows directly in the database     | Sensitive columns are unreadable ciphertext       | Pass    | Figure 6.1 (T08)    |
| T-28 | Security     | Try to update or delete an audit log row                       | Rejected by the database trigger                  | Pass    | T-28 figure         |
| T-29 | Security     | Passwords stored as BCrypt hashes                              | Hash only, never plain text                       | Pass    | T-29 figure         |
| T-30 | Notification | Manager cancels a session with booked patients                 | Patients get a notification                       | Pass    | S-17                |
| T-31 | Notification | Cancelled session shows as cancelled to patients               | Status shown on the page                          | Pass    | S-17                |
| T-32 | Manager      | Create a session for a doctor and room                         | Session appears in the list                       | Pass    | S-11                |
| T-33 | Manager      | Create an overlapping session for the same doctor or room      | Rejected by the exclusion constraint              | Pass    | T-33 figure         |
| T-34 | Admin        | Create a doctor account                                        | Doctor can log in                                 | Pass    | S-15                |
| T-35 | Admin        | View the audit log                                             | Actions listed with time                          | Pass    | S-16                |
| T-36 | Deploy       | Health endpoint on the live API                                | {"status":"UP"}                                   | Pass    | Section 9.2         |
