# Frontend tests

Draft prepared with assistance (see report section 13 for the tools used).

Tests were run on the live site: https://medichannel-navy.vercel.app

| No | Test | Steps | Expected | Actual | Result |
|----|------|-------|----------|--------|--------|
| 1 | Login with correct details | Open /login, enter a valid patient email and password, press Sign in | The page moves to /portal | Not run yet | Not run yet |
| 2 | Login with a wrong password | Open /login, enter a valid email with a wrong password, press Sign in | An error message is shown and the page stays on /login | Not run yet | Not run yet |
| 3 | Registration with different passwords | Open /register, fill the form with a different Confirm password, press Register | "Passwords do not match." is shown and no account is created | Not run yet | Not run yet |
| 4 | Admin page as a patient | Log in as a patient, then open /admin | The page redirects to /portal | Not run yet | Not run yet |
| 5 | Admin page as admin | Log in as the admin, open /admin | The users table is shown with the buttons Create staff, Audit log and Manager view | Not run yet | Not run yet |

## Notes
(to be filled in after the tests are run)
