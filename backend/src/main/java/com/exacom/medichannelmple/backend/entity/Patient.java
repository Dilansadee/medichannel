package com.exacom.medichannelmple.backend.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "patients")
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "full_name_enc", nullable = false)
    private String fullNameEnc;

    @Column(name = "nic_enc", nullable = false)
    private String nicEnc;

    @Column(name = "nic_hash", nullable = false, unique = true)
    private String nicHash;

    @Column(name = "dob_enc", nullable = false)
    private String dobEnc;

    @Column(nullable = false)
    private String gender;

    @Column(name = "phone_enc", nullable = false)
    private String phoneEnc;

    @Column(name = "address_enc", nullable = false)
    private String addressEnc;

    @Column(name = "created_at", insertable = false, updatable = false)
    private Instant createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getFullNameEnc() { return fullNameEnc; }
    public void setFullNameEnc(String fullNameEnc) { this.fullNameEnc = fullNameEnc; }

    public String getNicEnc() { return nicEnc; }
    public void setNicEnc(String nicEnc) { this.nicEnc = nicEnc; }

    public String getNicHash() { return nicHash; }
    public void setNicHash(String nicHash) { this.nicHash = nicHash; }

    public String getDobEnc() { return dobEnc; }
    public void setDobEnc(String dobEnc) { this.dobEnc = dobEnc; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getPhoneEnc() { return phoneEnc; }
    public void setPhoneEnc(String phoneEnc) { this.phoneEnc = phoneEnc; }

    public String getAddressEnc() { return addressEnc; }
    public void setAddressEnc(String addressEnc) { this.addressEnc = addressEnc; }

    public Instant getCreatedAt() { return createdAt; }
}