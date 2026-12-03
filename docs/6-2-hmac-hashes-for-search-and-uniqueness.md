### 6.2 HMAC hashes for search and uniqueness

Encrypted values cannot be compared directly, because each encryption gives a different result. For login and for the unique NIC rule the system also stores an HMAC-SHA256 hash (email_hash, nic_hash) made with the separate HASH_KEY. To log in, the server hashes the typed email and looks up the hash. A duplicate NIC is rejected by the unique index on nic_hash.
