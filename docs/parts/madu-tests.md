# UI tests

Draft prepared with assistance (see report section 13 for the tools used).

Tests were run by hand on the live site on 12 Dec 2026: https://medichannel-navy.vercel.app

| No | Test | Steps | Expected | Actual | Result |
|----|------|-------|----------|--------|--------|
| 1 | Dark theme | Open /doctors | The page has a dark background with light text | The page background is dark and the heading and text are light | Pass |
| 2 | Header when logged out | Open /login without logging in | The header shows the MediChannel logo and the links Doctors, Sign in and Register | The dark header shows the logo and the links Doctors, Sign in and a teal Register button | Pass |
| 3 | Doctor cards | Open /doctors | Each doctor is shown as a card with initials in a circle | Three cards were shown with the initials NS, B and L in a circle, the specialisation and the fee | Pass |
| 4 | Login page | Open /login | A centred card with the logo, the heading "Welcome back", and Email and Password inputs | The card was shown with the logo, "Welcome back", the two inputs and a Sign in button | Pass |
| 5 | Focus ring | On /login, click inside the Email input | A visible focus highlight appears around the input | A light teal ring appeared around the Email input | Pass |
| 6 | Narrow window | Open /doctors in the browser's device mode (Samsung Galaxy A55, 360 x 800) | The header, search box and cards stay readable and nothing is cut off | The header, the search box and the cards were readable and nothing was cut off | Pass |
| 7 | Footer | Scroll to the bottom of /doctors | The footer says that all patient data is fictional | The footer text "MediChannel · University project · All patient data is fictional" was shown at the bottom | Pass |

## Notes
- The /login page has its own light background with a white card. The dark theme from the global styles does not apply to it. The header on that page is dark.
- The footer has a light background, not a dark one.
- The root address (/) opens the /login page.
- The "Notifications" link in the header is dim and hard to read on the dark header (seen when logged in).
- Tests were done by looking at the pages. No automatic UI tests were used.
