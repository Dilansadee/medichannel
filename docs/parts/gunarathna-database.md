# Database (PostgreSQL)

Author: Gunarathna
Draft prepared with assistance (see report section 13 for the tools used), reviewed by Gunarathna.

## 1. What this part does
MediChannel stores its data in a PostgreSQL database hosted on Neon. The backend reads and writes it through entity classes and repositories. Sensitive personal data is stored encrypted, and the audit log can only be added to, never changed.

## 2. Main tables
The backend has an entity class for each of these:
- User, Role (account and role: patient, doctor, manager, admin)
- Patient, Doctor, Specialisation
- Room, ClinicSession
- Appointment, Consultation
- Feedback
- Notice, Notification
- ChatMessage
- AuditLog

## 3. Relationships between tables
<!-- Gunarathna: open the entity classes (Appointment, ClinicSession, Doctor, Patient) and write which table points to which, for example an appointment belongs to one session and one patient. -->

## 4. Encrypted and hashed columns
Columns ending in _enc hold values encrypted with AES-256-GCM. Columns ending in _hash hold an HMAC of the value, which allows searching for an exact value without storing it in readable form.

## 5. The audit log
The audit_logs table is append-only. A database trigger stops any update or delete of its rows.

## 6. Files I read
<!-- Gunarathna: list the entity and repository files you read. -->
