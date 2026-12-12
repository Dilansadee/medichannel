-- Report queries for MediChannel (SELECT only, no UPDATE or DELETE).
-- Author: Gunarathna
-- Draft prepared with assistance (see report section 13 for the tools used).
-- Table and column names come from the entity classes. These queries have not
-- been run against the live database. Personal data (names, NIC, phone, address)
-- is stored encrypted, so none of these queries read it.

-- 1. Number of active doctors per specialisation
-- Purpose: shows how many doctors each specialisation has.
SELECT s.name AS specialisation, COUNT(d.id) AS doctors
FROM specialisations s
LEFT JOIN doctors d ON d.specialisation_id = s.id AND d.active = true
GROUP BY s.name
ORDER BY doctors DESC;

-- 2. Number of appointments per session date
-- Purpose: shows how busy each day is.
SELECT se.session_date, COUNT(a.id) AS appointments
FROM appointments a
JOIN sessions se ON se.id = a.session_id
GROUP BY se.session_date
ORDER BY se.session_date;

-- 3. Sessions of one doctor
-- Purpose: lists the clinic sessions of a chosen doctor (change the name).
SELECT se.session_date, se.start_time, se.end_time, se.type, se.status
FROM sessions se
JOIN doctors d ON d.id = se.doctor_id
WHERE d.full_name = 'Dr.Liyanage'
ORDER BY se.session_date, se.start_time;

-- 4. Payment totals by method
-- Purpose: compares how much was paid by each payment method (for example cash and card).
SELECT a.payment_method, COUNT(*) AS payments, SUM(se.fee) AS total
FROM appointments a
JOIN sessions se ON se.id = a.session_id
WHERE a.payment_status = 'PAID'
GROUP BY a.payment_method;

-- 5. Number of cancelled appointments
-- Purpose: counts appointments with status CANCELLED.
SELECT COUNT(*) AS cancelled_appointments
FROM appointments
WHERE status = 'CANCELLED';
