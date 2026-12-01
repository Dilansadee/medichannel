package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.crypto.CryptoService;
import com.exacom.medichannelmple.backend.dto.AuthResponse;
import com.exacom.medichannelmple.backend.dto.LoginRequest;
import com.exacom.medichannelmple.backend.dto.RegisterRequest;
import com.exacom.medichannelmple.backend.entity.Patient;
import com.exacom.medichannelmple.backend.entity.Role;
import com.exacom.medichannelmple.backend.entity.User;
import com.exacom.medichannelmple.backend.repository.PatientRepository;
import com.exacom.medichannelmple.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;

@Service
public class AuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final Duration LOCK_TIME = Duration.ofMinutes(15);
    private static final Duration TOKEN_LIFETIME = Duration.ofHours(2);

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final CryptoService crypto;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final String dummyHash;   // used so unknown emails take the same time as wrong passwords

    public AuthService(UserRepository userRepository,
                       PatientRepository patientRepository,
                       CryptoService crypto,
                       PasswordEncoder passwordEncoder,
                       JwtEncoder jwtEncoder) {
        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.crypto = crypto;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.dummyHash = passwordEncoder.encode("not-a-real-password");
    }

    /** Patient self-registration. Everything personal is encrypted before saving. */
    @Transactional
    public void register(RegisterRequest r) {
        String emailHash = crypto.hash(r.email());
        String nicHash = crypto.hash(r.nic());

        if (userRepository.existsByEmailHash(emailHash)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This email is already registered");
        }
        if (patientRepository.existsByNicHash(nicHash)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This NIC is already registered");
        }

        User user = new User();
        user.setEmailEnc(crypto.encrypt(r.email().trim().toLowerCase()));
        user.setEmailHash(emailHash);
        user.setPasswordHash(passwordEncoder.encode(r.password()));
        user.setRole(Role.CUSTOMER);
        user = userRepository.save(user);

        Patient patient = new Patient();
        patient.setUserId(user.getId());
        patient.setFullNameEnc(crypto.encrypt(r.fullName().trim()));
        patient.setNicEnc(crypto.encrypt(r.nic().trim().toUpperCase()));
        patient.setNicHash(nicHash);
        patient.setDobEnc(crypto.encrypt(r.dateOfBirth().toString()));
        patient.setGender(r.gender());
        patient.setPhoneEnc(crypto.encrypt(r.phone()));
        patient.setAddressEnc(crypto.encrypt(r.address().trim()));
        patientRepository.save(patient);
    }

    /**
     * Login. NOTE: this method is deliberately NOT @Transactional - the failed-attempt
     * counter must be saved even though we throw an exception afterwards.
     */
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailHash(crypto.hash(req.email())).orElse(null);

        if (user == null) {
            passwordEncoder.matches(req.password(), dummyHash);   // same timing as a real check
            throw invalidLogin();
        }

        Instant now = Instant.now();
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(now)) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many failed attempts. Please try again in 15 minutes.");
        }

        if (!user.isActive() || !passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            int attempts = user.getFailedAttempts() + 1;
            if (attempts >= MAX_FAILED_ATTEMPTS) {
                user.setLockedUntil(now.plus(LOCK_TIME));
                attempts = 0;
            }
            user.setFailedAttempts(attempts);
            userRepository.save(user);
            throw invalidLogin();
        }

        user.setFailedAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);

        return new AuthResponse(
                createToken(user, now),
                user.getRole().name(),
                displayNameOf(user),
                user.isMustChangePassword(),
                TOKEN_LIFETIME.toSeconds());
    }

    private String createToken(User user, Instant now) {
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(String.valueOf(user.getId()))
                .issuedAt(now)
                .expiresAt(now.plus(TOKEN_LIFETIME))
                .claim("role", user.getRole().name())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    private String displayNameOf(User user) {
        if (user.getRole() == Role.CUSTOMER) {
            return patientRepository.findByUserId(user.getId())
                    .map(p -> crypto.decrypt(p.getFullNameEnc()))
                    .orElse("Patient");
        }
        return user.getDisplayName();
    }

    /** One general error for every kind of wrong login. */
    private ResponseStatusException invalidLogin() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    }
}