### 6.3 Passwords

Passwords are stored only as BCrypt hashes with cost 12 in users.password_hash. Plain passwords are never stored or logged. Staff accounts are created with a temporary password and the flag must_change_password. The user is sent to the change-password page at first login. After repeated wrong passwords the account is locked until locked_until (columns failed_attempts and locked_until).
