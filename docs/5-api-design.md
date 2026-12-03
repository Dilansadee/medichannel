## 5. API design

The API is a REST API over JSON. URLs are grouped by who may call them. Spring Security checks the group before any controller code runs, so a wrong role is stopped early.
