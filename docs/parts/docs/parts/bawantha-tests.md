# Test cases: Booking and Payment

Tester: Bawantha
Site: https://medichannel-navy.vercel.app (test accounts only, no data deleted)

| # | Test | Steps | Expected result | Actual result | Pass / Fail |
|---|------|-------|-----------------|---------------|-------------|
| 1 | Book a session | Sign in as the test patient. Open Doctors, choose a doctor, choose an open session, press Book and confirm. | The appointment is created with a queue number and appears in the patient area. | Booked Dr.Liyanage, Sat 12 Dec 2026. Confirmation showed "Your number: 1" and reference MC-Q9PPN73S. The patient area lists it as BOOKED, payment PENDING. | Pass |
| 2 | Fully booked session cannot be booked | Find a session with no numbers left (or fill one). Look at its card. | The card shows "Fully booked" and the Book button is replaced by "Unavailable". | Dr.Liyanage, Sat 12 Dec 2026, 10:00-11:00 (Online): the card shows "Fully booked" in red and the Book button is replaced by a grey "Unavailable" button. | Pass |
| 3 | Cancel a booking | Open the appointment from test 1 in the patient area and cancel it. | The appointment shows as cancelled and the number is freed. | Pressed Cancel on appointment MC-Q9PPN73S and confirmed "Cancel this appointment?". The status changed to CANCELLED, and the manager's reception table also shows it as CANCELLED. Whether the number was freed was not checked. | Pass (status). Number release not checked. |
| 4 | Manager records a cash payment | Book as the patient, then sign in as the test manager, check the patient in and press "Pay cash". | The payment is recorded as cash for that appointment. | Booked MC-TW7Y6PP3 (Dr.Liyanage, Sat 12 Dec, 06:00). As the manager I pressed Pay cash and the payment shows PAID. Then I pressed Arrived and the status changed to ARRIVED, payment still PAID. | Pass |
| 5 | Payment refused on a completed appointment | As the manager, try to record a payment for an appointment whose consultation is already completed. | The system refuses with "This appointment cannot be paid". | Booked MC-TD9KB5KQ and pressed Arrived without paying (ARRIVED, PENDING). As the doctor I started the 06:00 session and completed the consultations, so MC-TD9KB5KQ became COMPLETED, payment PENDING. As the manager I pressed Pay cash and the system answered "This appointment cannot be paid". | Pass |

## Notes
- In test 4 the payment was recorded before pressing Arrived. The reception table shows PAID but does not show whether the payment was cash or card.
- In test 5 the Pay cash and Pay card buttons were still shown for the COMPLETED appointment, although the system refused the payment when pressed.
