### 4.2 Naming convention

A column ending in \_enc holds AES-256-GCM ciphertext as Base64 text. A column ending in \_hash holds an HMAC-SHA256 hash in hex. The hash lets the system find or reject duplicates (for example, the same NIC) without decrypting every row.
