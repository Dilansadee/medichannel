# Booking, Sessions, Check-in and Payment

Author: Bawantha
Draft prepared with assistance (see report section 13 for the tools used), reviewed by Bawantha.

## 1. What this part does
This part covers the main business flow of MediChannel: a patient finds a doctor session, books a numbered place, is checked in at reception, pays at reception, and is seen by the doctor. The backend keeps the state of every session and appointment and refuses actions that are not allowed at that stage.

## 2. How a booking works (patient -> session -> queue number)
1. A manager creates a clinic session for a doctor with a date, start and end time, a fee, a type (physical or online) and a limited number of places.
2. A patient who is signed in opens the doctor's page and chooses a session that is open and still has numbers left.
3. When the patient confirms, the backend creates an appointment and gives the patient a queue number in that session.
4. The number of places left goes down by one. When no numbers are left, the session shows as fully booked and the Book button is replaced by "Unavailable".
5. The patient can see the appointment in the patient area and can cancel it while it is still allowed.

## 3. Check-in and payment (cash / card at reception)
There is no online payment gateway. Payment is recorded by a manager at reception, using "Pay cash" or "Pay card". The usual order is: book, check in at reception, record the payment, then the doctor starts the consultation.

## 4. Doctor starts and completes a session
The doctor opens the session from the doctor area and starts it. While it is in progress the doctor works through the patients in queue order and completes each consultation. When all patients are done the doctor completes the session. Appointment and session status change at each step.

## 5. Rules the system enforces
- A session that is full cannot be booked.
- Booking is closed for a session that is already in progress.
- A payment cannot be recorded for an appointment that is already completed (the system answers "This appointment cannot be paid").
- Only a manager can record a payment, and only a doctor can start or complete a session.
- Every action needs a signed-in user with the right role.

## 6. Files I read
- service/BookingService
- service/SessionService
- service/ReceptionService
- service/DoctorSessionService
- service/ConsultationService
- controller/SessionController
- controller/ReceptionController
- entity/Appointment, entity/ClinicSession, entity/Consultation
- repository/AppointmentRepository, repository/SessionRepository, repository/ConsultationRepository
