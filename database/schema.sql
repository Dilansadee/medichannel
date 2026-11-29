-- =====================================================================
-- MediChannel - PostgreSQL schema
-- Notes:
--   * Columns ending in _enc hold AES-256-GCM ciphertext (Base64 text),
--     written by the Spring Boot AttributeConverter.
--   * Columns ending in _hash hold HMAC-SHA256 hashes (hex) used for
--     login, uniqueness and search of encrypted fields.
--   * Times are Asia/Colombo. Money is NUMERIC. Records with history are
--     never deleted - their status changes instead (BR-11).
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS btree_gist;   -- needed for the overlap constraints (BR-02)

-- ---------------------------------------------------------------------
-- 1. users  (login accounts for all four roles)
-- ---------------------------------------------------------------------
CREATE TABLE users (
    id                    BIGSERIAL PRIMARY KEY,
    email_enc             TEXT         NOT NULL,
    email_hash            VARCHAR(64)  NOT NULL UNIQUE,
    password_hash         VARCHAR(100) NOT NULL,
    role                  VARCHAR(10)  NOT NULL
                          CHECK (role IN ('CUSTOMER', 'DOCTOR', 'MANAGER', 'ADMIN')),
    display_name          VARCHAR(100),                       -- staff only (patients use patients.full_name_enc)
    active                BOOLEAN      NOT NULL DEFAULT TRUE,
    failed_attempts       INT          NOT NULL DEFAULT 0 CHECK (failed_attempts >= 0),
    locked_until          TIMESTAMPTZ,
    must_change_password  BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- 2. patients  (personal data of CUSTOMER users - all encrypted)
-- ---------------------------------------------------------------------
CREATE TABLE patients (
    id             BIGSERIAL PRIMARY KEY,
    user_id        BIGINT       NOT NULL UNIQUE REFERENCES users(id),
    full_name_enc  TEXT         NOT NULL,
    nic_enc        TEXT         NOT NULL,
    nic_hash       VARCHAR(64)  NOT NULL UNIQUE,
    dob_enc        TEXT         NOT NULL,
    gender         VARCHAR(10)  NOT NULL CHECK (gender IN ('MALE', 'FEMALE', 'OTHER')),
    phone_enc      TEXT         NOT NULL,
    address_enc    TEXT         NOT NULL,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- 3. specialisations
-- ---------------------------------------------------------------------
CREATE TABLE specialisations (
    id           BIGSERIAL PRIMARY KEY,
    name         VARCHAR(100) NOT NULL UNIQUE,
    description  VARCHAR(255),
    active       BOOLEAN      NOT NULL DEFAULT TRUE
);

-- ---------------------------------------------------------------------
-- 4. doctors  (public profile, so not encrypted)
-- ---------------------------------------------------------------------
CREATE TABLE doctors (
    id                 BIGSERIAL PRIMARY KEY,
    user_id            BIGINT         NOT NULL UNIQUE REFERENCES users(id),
    specialisation_id  BIGINT         NOT NULL REFERENCES specialisations(id),
    full_name          VARCHAR(100)   NOT NULL,
    slmc_number        VARCHAR(30)    NOT NULL UNIQUE,
    qualifications     VARCHAR(255)   NOT NULL,
    fee                NUMERIC(10,2)  NOT NULL CHECK (fee >= 0),
    bio                TEXT,
    active             BOOLEAN        NOT NULL DEFAULT TRUE
);

-- ---------------------------------------------------------------------
-- 5. rooms
-- ---------------------------------------------------------------------
CREATE TABLE rooms (
    id        BIGSERIAL PRIMARY KEY,
    name      VARCHAR(50)  NOT NULL UNIQUE,
    location  VARCHAR(100),
    active    BOOLEAN      NOT NULL DEFAULT TRUE
);

-- ---------------------------------------------------------------------
-- 6. sessions  (a doctor's channelling session)
--    current_number = "now serving" number
--    last_number    = highest appointment number given so far (never reused)
-- ---------------------------------------------------------------------
CREATE TABLE sessions (
    id                   BIGSERIAL PRIMARY KEY,
    doctor_id            BIGINT         NOT NULL REFERENCES doctors(id),
    room_id              BIGINT         REFERENCES rooms(id),
    session_date         DATE           NOT NULL,
    start_time           TIME           NOT NULL,
    end_time             TIME           NOT NULL,
    type                 VARCHAR(10)    NOT NULL CHECK (type IN ('PHYSICAL', 'ONLINE')),
    max_patients         INT            NOT NULL CHECK (max_patients BETWEEN 1 AND 60),
    minutes_per_patient  INT            NOT NULL CHECK (minutes_per_patient BETWEEN 5 AND 30),
    fee                  NUMERIC(10,2)  NOT NULL CHECK (fee >= 0),
    status               VARCHAR(15)    NOT NULL DEFAULT 'SCHEDULED'
                         CHECK (status IN ('SCHEDULED', 'OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    delay_minutes        INT            NOT NULL DEFAULT 0 CHECK (delay_minutes >= 0),
    current_number       INT            NOT NULL DEFAULT 0 CHECK (current_number >= 0),
    last_number          INT            NOT NULL DEFAULT 0 CHECK (last_number >= 0),
    created_at           TIMESTAMPTZ    NOT NULL DEFAULT NOW(),

    CHECK (end_time > start_time),
    CHECK (last_number <= max_patients),
    -- BR-01: physical sessions need a room, online sessions do not
    CHECK ((type = 'PHYSICAL' AND room_id IS NOT NULL) OR (type = 'ONLINE' AND room_id IS NULL)),

    -- BR-02: a doctor cannot have overlapping sessions
    CONSTRAINT no_doctor_overlap EXCLUDE USING gist (
        doctor_id WITH =,
        tsrange(session_date + start_time, session_date + end_time) WITH &&
    ) WHERE (status <> 'CANCELLED'),

    -- BR-02: a room cannot be used by two sessions at the same time
    CONSTRAINT no_room_overlap EXCLUDE USING gist (
        room_id WITH =,
        tsrange(session_date + start_time, session_date + end_time) WITH &&
    ) WHERE (status <> 'CANCELLED' AND room_id IS NOT NULL)
);

-- ---------------------------------------------------------------------
-- 7. appointments
-- ---------------------------------------------------------------------
CREATE TABLE appointments (
    id                 BIGSERIAL PRIMARY KEY,
    session_id         BIGINT       NOT NULL REFERENCES sessions(id),
    patient_id         BIGINT       NOT NULL REFERENCES patients(id),
    appointment_number INT          NOT NULL CHECK (appointment_number >= 1),
    booking_ref        VARCHAR(20)  NOT NULL UNIQUE,
    reason_enc         TEXT         NOT NULL,
    status             VARCHAR(15)  NOT NULL DEFAULT 'BOOKED'
                       CHECK (status IN ('BOOKED', 'ARRIVED', 'IN_CONSULTATION',
                                         'COMPLETED', 'NO_SHOW', 'CANCELLED')),
    payment_status     VARCHAR(10)  NOT NULL DEFAULT 'PENDING'
                       CHECK (payment_status IN ('PENDING', 'PAID')),
    payment_method     VARCHAR(10)  CHECK (payment_method IN ('CASH', 'CARD')),
    created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    cancelled_at       TIMESTAMPTZ,

    -- BR-03: numbers are unique inside a session and never reused
    CONSTRAINT uq_session_number UNIQUE (session_id, appointment_number)
);

-- BR-04: one ACTIVE appointment per patient per session
CREATE UNIQUE INDEX uq_one_active_per_patient
    ON appointments (session_id, patient_id)
    WHERE status <> 'CANCELLED';

-- ---------------------------------------------------------------------
-- 8. consultations  (doctor's notes - encrypted, visible only to patient + doctor)
-- ---------------------------------------------------------------------
CREATE TABLE consultations (
    id                BIGSERIAL PRIMARY KEY,
    appointment_id    BIGINT       NOT NULL UNIQUE REFERENCES appointments(id),
    status            VARCHAR(10)  NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ENDED')),
    diagnosis_enc     TEXT,
    advice_enc        TEXT,
    prescription_enc  TEXT,
    started_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    ended_at          TIMESTAMPTZ
);

-- ---------------------------------------------------------------------
-- 9. chat_messages  (online consultation chat - encrypted)
-- ---------------------------------------------------------------------
CREATE TABLE chat_messages (
    id               BIGSERIAL PRIMARY KEY,
    consultation_id  BIGINT       NOT NULL REFERENCES consultations(id),
    sender_id        BIGINT       NOT NULL REFERENCES users(id),
    content_enc      TEXT         NOT NULL,
    sent_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- 10. notifications  (never contains medical data)
-- ---------------------------------------------------------------------
CREATE TABLE notifications (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT        NOT NULL REFERENCES users(id),
    type        VARCHAR(30)   NOT NULL,
    message     VARCHAR(255)  NOT NULL,
    is_read     BOOLEAN       NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- 11. feedback  (one per appointment)
-- ---------------------------------------------------------------------
CREATE TABLE feedback (
    id              BIGSERIAL PRIMARY KEY,
    appointment_id  BIGINT       NOT NULL UNIQUE REFERENCES appointments(id),
    patient_id      BIGINT       NOT NULL REFERENCES patients(id),
    doctor_id       BIGINT       NOT NULL REFERENCES doctors(id),
    rating          INT          NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment         VARCHAR(500),
    status          VARCHAR(10)  NOT NULL DEFAULT 'PENDING'
                    CHECK (status IN ('PENDING', 'APPROVED', 'HIDDEN')),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- 12. notices  (hospital notices)
-- ---------------------------------------------------------------------
CREATE TABLE notices (
    id          BIGSERIAL PRIMARY KEY,
    title       VARCHAR(150)  NOT NULL,
    body        TEXT          NOT NULL,
    published   BOOLEAN       NOT NULL DEFAULT TRUE,
    created_by  BIGINT        NOT NULL REFERENCES users(id),
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- 13. audit_logs  (append-only, never contains medical data)
-- ---------------------------------------------------------------------
CREATE TABLE audit_logs (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT        REFERENCES users(id),
    action      VARCHAR(60)   NOT NULL,
    details     VARCHAR(255),
    ip_address  VARCHAR(45),
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- The audit log cannot be edited or deleted
CREATE FUNCTION audit_logs_block_changes() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'audit_logs is append-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_logs_immutable
    BEFORE UPDATE OR DELETE ON audit_logs
    FOR EACH ROW EXECUTE FUNCTION audit_logs_block_changes();

-- ---------------------------------------------------------------------
-- Indexes (speed up the most common queries)
-- ---------------------------------------------------------------------
CREATE INDEX idx_sessions_doctor_date   ON sessions (doctor_id, session_date);
CREATE INDEX idx_sessions_date_status   ON sessions (session_date, status);
CREATE INDEX idx_appointments_session   ON appointments (session_id);
CREATE INDEX idx_appointments_patient   ON appointments (patient_id);
CREATE INDEX idx_chat_consultation      ON chat_messages (consultation_id, sent_at);
CREATE INDEX idx_notifications_user     ON notifications (user_id, is_read);
CREATE INDEX idx_audit_created          ON audit_logs (created_at);
CREATE INDEX idx_feedback_doctor        ON feedback (doctor_id, status);
