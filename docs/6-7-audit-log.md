### 6.7 Audit log

Important actions (logins, staff creation, session changes and similar) are written to audit_logs with the user id, an action name, a short detail and the IP address. Details never contain medical data. A database trigger blocks every UPDATE and DELETE on this table, so the log cannot be rewritten even by the application. The admin reads it on the audit page.
