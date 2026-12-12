# Frontend tests

Draft prepared with assistance (see report section 13 for the tools used).

Tests were run by hand on the live site on 12 Dec 2026: https://medichannel-navy.vercel.app

| No | Test | Steps | Expected | Actual | Result |
|----|------|-------|----------|--------|--------|
| 1 | Login with correct details | Open /login, enter the patient1 email and password, press Sign in | The page moves to /portal | The patient page opened with "Hello, patient1", the appointments list and the notification count in the header | Pass |
| 2 | Login with a wrong password | Open /login, enter the patient1 email with a wrong password, press Sign in | An error message is shown and the page stays on /login | The message "Invalid email or password" was shown on /login | Pass |
| 3 | Registration with different passwords | Open /register, fill the form (fictional data) with a different Confirm password, press Register | "Passwords do not match." is shown and no account is created | The message "Passwords do not match" was shown | Pass |
| 4 | Admin page as a patient | Log in as patient1, then open /admin | The page redirects away from /admin (the code sends non-admins to /portal) | The admin page was not shown. The browser ended on /patient | Pass |
| 5 | Admin page as admin | Log in as the admin, open /admin | The users table is shown with the buttons Create staff, Audit log and Manager view | The users table was shown with the three buttons | Pass |

## Notes
- In test 4 the browser ended on /patient and not on /portal. I did not read the /portal page, so I did not check how it sends a patient on to /patient.
- Test 3 does not check the server side of registration. It only checks the check made in the browser.
- Chat, the live refresh and the notification bell were not tested in this table.
