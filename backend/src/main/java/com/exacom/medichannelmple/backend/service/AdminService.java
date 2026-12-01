package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.crypto.CryptoService;
import com.exacom.medichannelmple.backend.dto.DoctorRequest;
import com.exacom.medichannelmple.backend.dto.ManagerRequest;
import com.exacom.medichannelmple.backend.entity.Doctor;
import com.exacom.medichannelmple.backend.entity.Role;
import com.exacom.medichannelmple.backend.entity.User;
import com.exacom.medichannelmple.backend.repository.DoctorRepository;
import com.exacom.medichannelmple.backend.repository.SpecialisationRepository;
import com.exacom.medichannelmple.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final SpecialisationRepository specialisationRepository;
    private final CryptoService crypto;
    private final PasswordEncoder passwordEncoder;

    public AdminService(UserRepository userRepository,
                        DoctorRepository doctorRepository,
                        SpecialisationRepository specialisationRepository,
                        CryptoService crypto,
                        PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.specialisationRepository = specialisationRepository;
        this.crypto = crypto;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Long createDoctor(DoctorRequest r) {
        if (doctorRepository.existsBySlmcNumber(r.slmcNumber().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This SLMC number is already registered");
        }
        if (!specialisationRepository.existsById(r.specialisationId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Specialisation not found");
        }

        User user = newStaffUser(r.email(), r.temporaryPassword(), Role.DOCTOR, r.fullName().trim());
        user = userRepository.save(user);

        Doctor doctor = new Doctor();
        doctor.setUserId(user.getId());
        doctor.setSpecialisationId(r.specialisationId());
        doctor.setFullName(r.fullName().trim());
        doctor.setSlmcNumber(r.slmcNumber().trim());
        doctor.setQualifications(r.qualifications().trim());
        doctor.setFee(r.fee());
        doctor.setBio(r.bio());
        return doctorRepository.save(doctor).getId();
    }

    @Transactional
    public Long createManager(ManagerRequest r) {
        User user = newStaffUser(r.email(), r.temporaryPassword(), Role.MANAGER, r.displayName().trim());
        return userRepository.save(user).getId();
    }

    /** Staff get a temporary password and must change it at first login. */
    private User newStaffUser(String email, String password, Role role, String displayName) {
        String emailHash = crypto.hash(email);
        if (userRepository.existsByEmailHash(emailHash)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This email is already registered");
        }
        User user = new User();
        user.setEmailEnc(crypto.encrypt(email.trim().toLowerCase()));
        user.setEmailHash(emailHash);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        user.setDisplayName(displayName);
        user.setMustChangePassword(true);
        return user;
    }
}