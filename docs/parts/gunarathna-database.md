# Database (PostgreSQL)

Draft prepared with assistance (see report section 13 for the tools used).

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
The entities store relations as plain id columns (no @ManyToOne). The links are:
- appointments.session_id points to sessions. An appointment belongs to one session.
- appointments.patient_id points to patients. An appointment belongs to one patient.
- sessions.doctor_id points to doctors. A session is run by one doctor.
- sessions.room_id points to rooms. A session takes place in one room.
- doctors.specialisation_id points to specialisations. A doctor has one specialisation.
- doctors.user_id points to users. Each doctor has one login account (unique).
- patients.user_id points to users. Each patient has one login account (unique).

Other facts from the entities:
- appointments.booking_ref is unique. Status defaults to BOOKED and payment_status defaults to PENDING.
- doctors.slmc_number is unique.
- specialisations.name is unique.
- patients.nic_hash is unique, so the same NIC cannot register twice.

## 4. Encrypted and hashed columns
Columns ending in _enc hold values encrypted with AES-256-GCM. Examples: appointments.reason_enc, and patients.full_name_enc, nic_enc, dob_enc, phone_enc, address_enc. Columns ending in _hash (patients.nic_hash) hold an HMAC of the value, which allows searching for an exact value without storing it in readable form.

## 5. The audit log
The audit_logs table is append-only. A database trigger stops any update or delete of its rows.

## 6. Files I read
Entity classes in the backend package (entity folder):
- Appointment
- ClinicSession
- Doctor
- Patient
- Specialisation
