### 4.3 Business rules enforced by the database

The rules are written as constraints so that a bug in the application cannot break them.

| Rule                                                         | How PostgreSQL enforces it                                                                  |
|--------------------------------------------------------------|---------------------------------------------------------------------------------------------|
| A physical session needs a room, an online session has none  | CHECK on type and room_id                                                                   |
| A doctor cannot have two overlapping sessions                | EXCLUDE USING gist on doctor_id and a tsrange of date and time, ignoring cancelled sessions |
| A room cannot be used by two sessions at the same time       | A second EXCLUDE constraint on room_id                                                      |
| Appointment numbers are unique in a session and never reused | UNIQUE (session_id, appointment_number) and a last_number counter that only increases       |
| A patient has only one active appointment per session        | Partial unique index on (session_id, patient_id) where status is not CANCELLED              |
| A session never has more bookings than max_patients          | CHECK (last_number \<= max_patients)                                                        |
| One feedback per appointment                                 | UNIQUE (appointment_id)                                                                     |
| The audit log cannot be changed                              | A trigger raises an exception on UPDATE or DELETE                                           |

The btree_gist extension is needed for the two overlap constraints. Valid values for roles, statuses, gender and payment method are limited with CHECK constraints.
