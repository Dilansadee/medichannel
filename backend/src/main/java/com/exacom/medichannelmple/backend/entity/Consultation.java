package com.exacom.medichannelmple.backend.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "consultations")
public class Consultation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "appointment_id", nullable = false, unique = true)
    private Long appointmentId;

    @Column(nullable = false)
    private String status = "ACTIVE";

    @Column(name = "diagnosis_enc")
    private String diagnosisEnc;

    @Column(name = "advice_enc")
    private String adviceEnc;

    @Column(name = "prescription_enc")
    private String prescriptionEnc;

    @Column(name = "started_at", nullable = false, updatable = false)
    private Instant startedAt = Instant.now();

    @Column(name = "ended_at")
    private Instant endedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getAppointmentId() { return appointmentId; }
    public void setAppointmentId(Long appointmentId) { this.appointmentId = appointmentId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getDiagnosisEnc() { return diagnosisEnc; }
    public void setDiagnosisEnc(String diagnosisEnc) { this.diagnosisEnc = diagnosisEnc; }

    public String getAdviceEnc() { return adviceEnc; }
    public void setAdviceEnc(String adviceEnc) { this.adviceEnc = adviceEnc; }

    public String getPrescriptionEnc() { return prescriptionEnc; }
    public void setPrescriptionEnc(String prescriptionEnc) { this.prescriptionEnc = prescriptionEnc; }

    public Instant getStartedAt() { return startedAt; }

    public Instant getEndedAt() { return endedAt; }
    public void setEndedAt(Instant endedAt) { this.endedAt = endedAt; }
}