### 6.1 Encryption of personal and medical data

Every column that holds personal or medical data is encrypted before it is written to PostgreSQL. A JPA AttributeConverter encrypts on save and decrypts on load, so the rest of the code works with normal Java strings.

| Data                                          | Table and column          |
|-----------------------------------------------|---------------------------|
| Email address                                 | users.email_enc           |
| Full name, NIC, date of birth, phone, address | patients.\*\_enc          |
| Reason for visit                              | appointments.reason_enc   |
| Diagnosis, advice, prescription               | consultations.\*\_enc     |
| Chat messages                                 | chat_messages.content_enc |

The algorithm is AES-256-GCM. GCM gives both secrecy and tamper detection. A new random value (IV) is generated for every encrypted value, so the same text never gives the same ciphertext. The key comes from the ENCRYPTION_KEY environment variable and is never in the repository.

**Evidence.** Test case T-27 queries patients and chat_messages directly in the Neon SQL editor. The result shows only unreadable Base64 text (Figure 6.1).


*Figure 6.1: Encrypted columns in the Neon SQL editor (T08)*
