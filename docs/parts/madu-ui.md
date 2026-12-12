# UI and styling

## 1. What this part does
This part covers the look of the MediChannel frontend: the dark theme, the shared styles, the header and the main cards and tables. The styling was changed without changing the logic of the pages.

## 2. Global styles (app/globals.css)
- It uses Tailwind CSS v4 (`@import "tailwindcss"`) and sets the font through `@theme inline`.
- The page background is dark (#0b1220) with soft teal glows. The text colour is light (#e2e8f0) and headings are lighter (#f1f5f9).
- White and light-grey surfaces (cards, forms) keep dark text, so they stay readable on the dark page.
- It sets a visible focus ring, styled form inputs and a highlight on table rows when the mouse is over them.
- Shared classes: `.card`, `.card-hover`, `.btn` with `.btn-primary`, `.btn-secondary` and `.btn-danger`, and `.badge`.
- A reduced-motion rule turns off animation for users who ask for it.

## 3. Layout and font (app/layout.tsx)
- The Inter font is loaded with next/font/google.
- The footer stays at the bottom of the page and says that all patient data is fictional.

## 4. Header (components/Header.tsx)
- A dark header that stays at the top while scrolling.
- A teal gradient "+" logo and the name MediChannel with "Channel" in teal.
- Links change colour when the mouse is over them, and the Register button is teal.

## 5. Pages and components
- Login page (app/login/page.tsx): centred card with the logo, a welcome heading and styled inputs.
- Doctors page (app/doctors/page.tsx): doctor cards with initials in a circle.
- Session card (components/SessionCard.tsx): the card that shows one clinic session.
- User table (components/UserTable.tsx): the admin table, with coloured badges for role and status.

## 6. Files I read
- frontend/app/globals.css
- frontend/app/layout.tsx
- frontend/components/Header.tsx
- frontend/app/login/page.tsx
- frontend/app/doctors/page.tsx
- frontend/components/SessionCard.tsx
- frontend/components/UserTable.tsx
