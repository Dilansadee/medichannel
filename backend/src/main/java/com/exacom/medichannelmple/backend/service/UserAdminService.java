package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.crypto.CryptoService;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Admin tools for user accounts. Passwords are never returned. */
@Service
public class UserAdminService {

    private final JdbcTemplate jdbc;
    private final CryptoService crypto;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public UserAdminService(JdbcTemplate jdbc, CryptoService crypto) {
        this.jdbc = jdbc;
        this.crypto = crypto;
    }

    public List<Map<String, Object>> list() {
        String sql = """
                select id, email_enc, role, display_name, active, locked_until, must_change_password, created_at
                from users order by id
                """;
        return jdbc.query(sql, (rs, rowNum) -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", rs.getLong("id"));
            m.put("email", crypto.decrypt(rs.getString("email_enc")));
            m.put("role", rs.getString("role"));
            m.put("name", rs.getString("display_name"));
            m.put("active", rs.getBoolean("active"));
            Timestamp locked = rs.getTimestamp("locked_until");
            m.put("locked", locked != null && locked.toInstant().isAfter(Instant.now()));
            m.put("mustChangePassword", rs.getBoolean("must_change_password"));
            m.put("createdAt", rs.getTimestamp("created_at").toInstant());
            return m;
        });
    }

    @Transactional
    public void setActive(Long adminId, Long targetId, boolean value) {
        if (adminId.equals(targetId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot change your own account status");
        }
        int rows = jdbc.update("update users set active = ? where id = ?", value, targetId);
        if (rows == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
    }

    @Transactional
    public void resetPassword(Long targetId, String newPassword) {
        int rows = jdbc.update(
                "update users set password_hash = ?, must_change_password = true, failed_attempts = 0, locked_until = null where id = ?",
                encoder.encode(newPassword), targetId);
        if (rows == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
    }
}