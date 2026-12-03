### 4.1 Tables

| Table           | Purpose                                | Key columns                                                                                                                          |
|-----------------|----------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| users           | Login accounts for all four roles      | email_enc, email_hash (unique), password_hash, role, failed_attempts, locked_until, must_change_password                             |
| patients        | Personal data of CUSTOMER users        | user_id (unique), full_name_enc, nic_enc, nic_hash (unique), dob_enc, phone_enc, address_enc                                         |
| specialisations | Medical specialities                   | name (unique), active                                                                                                                |
| doctors         | Public doctor profile                  | user_id, specialisation_id, slmc_number (unique), fee, qualifications                                                                |
| rooms           | Consulting rooms                       | name (unique), location, active                                                                                                      |
| sessions        | A doctor's channelling session         | doctor_id, room_id, date and times, type, max_patients, minutes_per_patient, fee, status, delay_minutes, current_number, last_number |
| appointments    | A patient's booking in a session       | session_id, patient_id, appointment_number, booking_ref (unique), reason_enc, status, payment_status                                 |
| consultations   | Doctor's notes, one per appointment    | appointment_id (unique), diagnosis_enc, advice_enc, prescription_enc                                                                 |
| chat_messages   | Online consultation chat               | consultation_id, sender_id, content_enc, sent_at                                                                                     |
| notifications   | Messages for users, never medical data | user_id, type, message, is_read                                                                                                      |
| feedback        | One rating per appointment             | appointment_id (unique), doctor_id, rating, status                                                                                   |
| notices         | Hospital notices                       | title, body, published, created_by                                                                                                   |
| audit_logs      | Append-only record of actions          | user_id, action, details, ip_address                                                                                                 |
