package com.exacom.medichannelmple.backend.config;

import com.exacom.medichannelmple.backend.crypto.CryptoService;
import com.exacom.medichannelmple.backend.entity.Role;
import com.exacom.medichannelmple.backend.entity.User;
import com.exacom.medichannelmple.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Runs when the app starts. Creates the first ADMIN account from environment variables. */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final CryptoService crypto;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public DataSeeder(UserRepository userRepository,
                      CryptoService crypto,
                      PasswordEncoder passwordEncoder,
                      @Value("${app.admin.email:}") String adminEmail,
                      @Value("${app.admin.password:}") String adminPassword) {
        this.userRepository = userRepository;
        this.crypto = crypto;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            return;   // nothing to create
        }

        String emailHash = crypto.hash(adminEmail);
        if (userRepository.existsByEmailHash(emailHash)) {
            return;   // already created on an earlier start
        }

        User admin = new User();
        admin.setEmailEnc(crypto.encrypt(adminEmail.trim().toLowerCase()));
        admin.setEmailHash(emailHash);
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ADMIN);
        admin.setDisplayName("System Administrator");
        userRepository.save(admin);

        log.info("ADMIN account created");   // no personal data in logs
    }
}