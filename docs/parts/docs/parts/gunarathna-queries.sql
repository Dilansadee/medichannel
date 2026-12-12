-- Report queries for MediChannel (SELECT only, no UPDATE or DELETE).
-- Author: Gunarathna
-- Table and column names are placeholders. Check them against the entity classes
-- in the backend and correct them before use.

-- 1. Number of doctors per specialisation
-- Purpose: shows how many doctors each specialisation has.
-- SELECT s.name, COUNT(d.id) FROM specialisation s LEFT JOIN doctor d ON d.specialisation_id = s.id GROUP BY s.name;

-- 2. Number of appointments per day
-- Purpose: shows how busy each day is.

-- 3. Sessions of one doctor
-- Purpose: lists the clinic sessions of a chosen doctor.

-- 4. Payment totals, cash versus card
-- Purpose: compares how much was paid in cash and by card.

-- 5. Number of cancelled appointments
-- Purpose: counts appointments with status CANCELLED.
