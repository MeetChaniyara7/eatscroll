# eatscroll — Project Plan & Change Log

This file tracks **what we plan to change** (phases) and **what has actually been changed** (change log).

**Status:** 🟢 Phase 5 done — next: Phase 6 (Engineering quality)
**Last updated:** 2026-12-03

**How to use this file**
- Tick a task `[x]` when it's done.
- Every finished task also gets an entry in the **Change Log** at the bottom (date, phase, what changed, files touched).
- Do not start a new phase until the current one is done and tested.

**Legend:** `[ ]` todo · `[~]` in progress · `[x]` done · `BE` backend · `FE` frontend

---

## Coding Rules (apply to every phase)
The code must stay **easy for a beginner to read**, in the **same style it is written in today**. This is a MERN project (MongoDB, Express, React, Node).

**General**
- Keep the existing folder structure and file naming (`*.controller.js`, `*.model.js`, `*.routes.js`, `*.middleware.js`, `pages/`, `components/`, `styles/`).
- Do **not** reformat or restructure existing code that the task doesn't need to touch.
- Plain JavaScript only — no TypeScript.
- Prefer simple, readable code over clever code. No heavy abstractions, no design-pattern layers.
- Add a short comment above anything non-obvious, in the same tone as existing comments (e.g. `/* POST /api/food/ [protected] */`).
- Only add an npm package when the task really needs it; say why in the change log.

**Backend style**
- CommonJS: `require(...)` and `module.exports = { ... }`.
- Controllers are named `async function name(req, res) { ... }` and exported together at the bottom.
- Models: `const xModel = mongoose.model("x", xSchema)`.
- Responses look like `res.status(200).json({ message: "...", data })`.
- Validation: simple `if` checks that return `res.status(400).json({ message })` — no validation libraries.

**Frontend style**
- Functional components as arrow functions: `const Page = () => { ... }` with `export default Page`.
- `useState` / `useEffect` / `axios` — no Redux, no React Query.
- Plain CSS files in `src/styles/` using the variables in `theme.css` — no Tailwind, no CSS-in-JS. Avoid new inline styles.
- One page per file in `src/pages/...`, reusable pieces in `src/components/`.

**After every task**
- Tick the task in this file and add a Change Log entry (what, why, files).
- Make sure the backend starts and the frontend builds (`npm run build`) before marking a phase done.

---

## Phase overview

| Phase | Name | Goal | Status |
|---|---|---|---|
| 0 | Project setup & hygiene | Clean repo, git, env config, dev scripts | ✅ Done (folder rename left to user) |
| 1 | Bug fixes & security | Make the existing app correct and safe | ✅ Done |
| 2 | Frontend foundation | Shared API client, auth context, protected routes, toasts | ✅ Done |
| 3 | UI redesign | Make it look like a real product | ✅ Done |
| 4 | Core features | Comments, dashboard, search, infinite scroll, profiles, follow | ✅ Done |
| 5 | Real-world features | Ordering + payments, notifications, geo-search, reviews | ✅ Done |
| 6 | Engineering quality | Security hardening, tests, API docs, code structure | ⬜ Not started |
| 7 | Deployment & presentation | Live demo, CI, README, resume-ready | ⬜ Not started |

---

## Phase 0 — Project setup & hygiene
**Result after this phase:** Clean, version-controlled repo that runs with one command on any machine; no secrets or large videos committed.

- [ ] Rename project folder from `Youtube-project-food-view` to `eatscroll` *(user does this by hand)*
- [x] Git baseline — repo already existed (12 commits); baseline commit `58be22f` made on top instead of re-running `git init`
- [x] Root `.gitignore`: `.env`, `node_modules`, `dist`, `vdeos/`, `venv/`
- [x] Stop tracking the sample MP4s in git (files kept on disk in `vdeos/`; seed uses the same videos from Pexels URLs)
- [x] BE: add `nodemon` + `"dev"` / `"start"` scripts to `backend/package.json`
- [x] BE: read `PORT` and `CLIENT_URL` (CORS origin) from `.env`; update `.env.example`
- [x] FE: add `frontend/.env.example` with `VITE_API_URL`
- [x] BE: `npm run seed` script — creates demo user, demo partner, sample dishes
- [x] Make `connectDB()` exit the process if Mongo fails to connect, and start the server only after it connects

---

## Phase 1 — Bug fixes & security
**Result after this phase:** The existing features work correctly, errors are handled, and roles can't be mixed up.

### Backend
- [x] Add `role` (`user` / `partner`) to the JWT payload
- [x] Auth middleware: check role; return 401 if account not found (fixes `null` crash in `createFood`)
- [x] JWT `expiresIn: '7d'`; cookie options `httpOnly`, `sameSite`, `secure` (in production)
- [x] Input validation with simple `if` checks (register, login, create food, valid ObjectId)
- [x] Global error-handling middleware + 404 route handler
- [x] Multer: `fileSize` limit + video-only `fileFilter`; rename upload field `"mama"` → `"video"`
- [x] Unique compound index `{ user, food }` on Like and Save models
- [x] `GET /api/food`: sort newest first + `populate('foodPartner', 'name')`
- [x] `GET /api/food/save`: return `200 []` instead of 404 when empty
- [x] Return 404 when liking/saving a food that doesn't exist
- [x] Partner profile route: allow both users and partners (or make it public)
- [x] Return `isLiked` / `isSaved` per item for the logged-in user
- [x] Add `timestamps` to Food and FoodPartner models
- [x] Logout routes: change `GET` → `POST`

### Frontend
- [x] Wrap all API calls in `try/catch` and show error messages (login, register, upload)
- [x] Show food **name** in the reel (currently only description)
- [x] Like/save buttons show filled state when liked/saved
- [x] Saved page: remove the item from the list on unsave
- [x] Profile: fix `key={v._id}`, remove unused `use` import, replace fake stats with real ones (dishes, likes, saves), remove hardcoded Unsplash avatar
- [x] Hide comment button until comments exist (Phase 4)
- [x] Use `<Link>` instead of `<a href>` in login pages
- [x] Update `index.html` title and favicon

---

## Phase 2 — Frontend foundation
**Result after this phase:** Login survives page refresh, pages are protected by role, and every action gives feedback.

- [x] Shared `src/api/client.js` axios instance using `VITE_API_URL` + `withCredentials`
- [x] Move all API calls into `src/api/*.js` (auth, food, partner)
- [x] BE: `GET /api/auth/me` endpoint (returns current user/partner + role)
- [x] `AuthContext` + `useAuth()` hook (user, role, login, logout, loading)
- [x] `ProtectedRoute` with role checks (user-only, partner-only)
- [x] Redirect logged-out users to login; redirect logged-in users away from auth pages
- [x] Logout button (user + partner)
- [x] Toast notifications (`sonner` or `react-hot-toast`)
- [x] Partner navigation (Upload / My Store / Logout) — Dashboard link comes with the dashboard in Phase 4
- [x] 404 Not Found page

---

## Phase 3 — UI redesign
**Result after this phase:** A polished, branded, responsive app that looks good in screenshots and demos.

- [x] Keep plain CSS: clean up `theme.css` variables and move existing inline styles into CSS files
- [x] Branding: logo, favicon, colour palette, font (Inter / Poppins)
- [x] Landing page for logged-out visitors (hero, phone mockup, "For Diners" / "For Restaurants")
- [x] Move feed to `/feed`
- [x] Reel redesign: restaurant avatar + name at top, dish name + price, "…more" description
- [x] Double-tap to like with heart animation
- [x] Tap to mute/unmute, video progress bar
- [x] Skeleton loaders for feed, saved, profile
- [x] Friendly empty states with illustration + call-to-action
- [x] Auth forms: field-level errors, show/hide password, password strength, loading spinner on submit
- [x] User/Partner segmented toggle on auth pages
- [x] Upload page: real upload progress bar, category / price / tags fields, character counter
- [x] Partner profile: cover banner, real stats, Videos / About tabs, hover-preview grid *(cover image + avatar **upload** moved to Phase 4 — needs a backend upload endpoint)*
- [x] Desktop layout: centred reel column + sidebar nav
- [x] Dark / light theme toggle
- [x] Page transitions (CSS fade-in instead of `framer-motion` — simpler, no extra package) + accessible focus styles

---

## Phase 4 — Core features
**Result after this phase:** A full-featured social food discovery app.

- [x] **Comments:** `Comment` model, add/list/delete APIs, bottom-sheet comment drawer, `commentsCount`
- [x] **Food model additions:** `price`, `category`, `isVeg`, `tags`, `views`
- [x] **Partner dashboard:** list own dishes, edit, delete (also delete from ImageKit)
- [x] **Partner analytics:** views / likes / saves per dish with charts (`recharts`)
- [x] **Search:** MongoDB text index on dish + restaurant name; search page with debounce
- [x] **Filters:** category, veg/non-veg, price range
- [x] **Infinite scroll:** cursor-based pagination on feed
- [x] **User profile:** edit name + avatar, liked dishes, change password
- [x] **Partner profile images:** avatar + cover image upload (moved from Phase 3)
- [x] **Follow restaurants:** Follow model, follower counts, "Following" vs "For You" feed tabs
- [x] **View tracking:** count a view after 3+ seconds of playback; "Trending" sort

---

## Phase 5 — Real-world features
**Result after this phase:** An actual food ordering platform, not just a reels clone.

- [x] **Cart:** add dish to cart, quantity, cart page (single restaurant per order)
- [x] **Orders:** `Order` model, place order, order history for users
- [x] **Payments:** Razorpay test mode (create order, verify signature on backend)
- [x] **Partner orders page:** status flow Pending → Preparing → Out for delivery → Delivered
- [x] **Real-time notifications (Socket.io):** new order, order status updates, likes/comments
- [x] **Location:** partner location with `2dsphere` index; "Restaurants near me"
- [x] **Ratings & reviews:** per dish/restaurant, average rating shown
- [x] **Forgot password + email verification:** Nodemailer + time-limited tokens
- [x] **Google OAuth login**
- [x] **Admin panel:** approve partners, handle reported videos, ban users

---

## Phase 6 — Engineering quality
**Result after this phase:** Code that holds up in a technical interview.

- [ ] Tidy BE: remove duplicated code, keep same `controllers / models / routes / middlewares / services` folders
- [ ] Security: `helmet`, `express-rate-limit` on auth routes, `express-mongo-sanitize`, CORS from env
- [ ] Optimistic likes/saves on FE using plain `useState` (update UI first, roll back on error)
- [ ] Backend tests: Jest + Supertest (auth, food, likes, orders)
- [ ] Frontend tests: Vitest + React Testing Library (ReelFeed, auth forms)
- [ ] Swagger API docs at `/api-docs`
- [ ] ESLint + Prettier for both frontend and backend
- [ ] Request logging (`morgan`)

---

## Phase 7 — Deployment & presentation
**Result after this phase:** A live link you can put on your resume and LinkedIn.

- [ ] MongoDB Atlas production database
- [ ] Deploy backend (Render / Railway) and frontend (Vercel)
- [ ] Production cookie / CORS config (cross-site cookies, HTTPS)
- [ ] Dockerfile for backend + `docker-compose.yml` (api + mongo)
- [ ] GitHub Actions: lint + tests on every push
- [ ] README: live demo link, screenshots/GIF, features list, tech stack badges, architecture diagram, setup steps, demo login details
- [ ] Short demo video (1–2 min)
- [ ] Final resume bullet + LinkedIn post

---

## Change Log

Add newest entries at the top. One entry per completed task or group of related tasks.

### 2026-12-03 — Phase 5: wrap-up
- Phase 5 marked done. Full browser regression test from earlier phases (31 checks) still passes; frontend `npm run build` and ESLint are clean (main bundle 410 kB, the chart library stays in the lazy-loaded dashboard); every backend file passes a syntax check.
- Test data cleaned up: 4 test users and 2 test restaurants deleted with everything they created (orders, reviews, reports, likes, comments, follows); your own "sushi" dish was not touched (0 views / likes / comments / ratings); demo data re-seeded (demo user, demo partner with a Bengaluru location, demo admin, 6 dishes). No files were uploaded to ImageKit during Phase 5 testing.
- All new .env variables in this phase (all optional — the app works without them): backend `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (online payments; without them only cash on delivery), `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` (without them emails go to the Ethereal test inbox), `GOOGLE_CLIENT_ID`; frontend `VITE_GOOGLE_CLIENT_ID` (without them the Google button is hidden).
- New npm packages in this phase: backend `razorpay`, `socket.io`, `nodemailer`, `google-auth-library`; frontend `socket.io-client`.
- Files: `PROJECT_PLAN.md`, `backend/seed.js` (re-run only)

### 2026-12-03 — Phase 5.10: Admin panel
- What changed: Users have a `role` (`"user"` / `"admin"`) and `isBanned`; food partners have `isApproved`. Admins log in on the normal user login page and get an `admin` token (no sign-up for admins: new `make-admin.js` script, `npm run make-admin -- email`). New `authAdminMiddleware` (also re-checks the role in the database). **Banned** users are refused at login, on `/me` and by every user route. **New restaurants must be approved** before they can upload (`createFood` returns 403 until then). New `report.model.js` (user, food, reason; one report per user per video) + `POST /api/food/:id/report`. The "delete a food and everything attached" code moved into one shared helper `removeFood` (`utils/food.utils.js`), used by the partner's delete and by the admin's "Remove video". New `admin.controller.js` + `admin.routes.js`: stats, restaurants (Waiting / Approved / All) with approve / unapprove (the partner gets a **live socket toast** and uploading unlocks without a refresh), reported videos grouped by video (count, reasons) with **Remove video** / **Dismiss**, users with search (special characters escaped) and **Ban** / **Unban** (admins can't be banned). Frontend: **Report** (flag) button on reels → `ReportDialog` (pick a reason), new **Admin** page (`/admin`) with number tiles and Restaurants / Reported videos / Users tabs, `PartnerApprovalBanner` on the partner dashboard and upload page, admin-aware routing (login, Google login, `ProtectedRoute`, `GuestRoute`). `seed.js` adds a demo admin, approves the demo store and also cleans demo orders / reviews / reports.
- Data change: the 3 restaurants that already existed (including yours) were marked approved with a one-time update, so nothing changed for them.
- New endpoints: `POST /api/food/:id/report` (user); admin only: `GET /api/admin/stats`, `GET /api/admin/partners?status=`, `PATCH /api/admin/partners/:id/approval`, `GET /api/admin/reports`, `DELETE /api/admin/foods/:foodId`, `DELETE /api/admin/reports/:foodId`, `GET /api/admin/users?q=`, `PATCH /api/admin/users/:id/ban`. Changed: user login responses include `role`.
- Demo admin: `demo.admin@eatscroll.com` / `demo1234` (log in on the user login page).
- Files: `backend/src/models/report.model.js` (new), `backend/src/controllers/admin.controller.js` (new), `backend/src/routes/admin.routes.js` (new), `backend/make-admin.js` (new), `backend/src/models/user.model.js`, `backend/src/models/foodpartner.model.js`, `backend/src/middlewares/auth.middleware.js`, `backend/src/controllers/auth.controller.js`, `backend/src/controllers/food.controller.js`, `backend/src/routes/food.routes.js`, `backend/src/utils/food.utils.js`, `backend/src/app.js`, `backend/seed.js`, `backend/package.json`, `frontend/src/api/admin.js` (new), `frontend/src/pages/admin/AdminPage.jsx` (new), `frontend/src/components/admin/AdminPartners.jsx` (new), `frontend/src/components/admin/AdminReports.jsx` (new), `frontend/src/components/admin/AdminUsers.jsx` (new), `frontend/src/components/ReportDialog.jsx` (new), `frontend/src/components/PartnerApprovalBanner.jsx` (new), `frontend/src/styles/admin.css` (new), `frontend/src/styles/report-dialog.css` (new), `frontend/src/api/food.js`, `frontend/src/utils/foodOptions.js`, `frontend/src/components/ReelItem.jsx`, `frontend/src/styles/reels.css`, `frontend/src/components/SocketNotifications.jsx`, `frontend/src/components/ProtectedRoute.jsx`, `frontend/src/components/GuestRoute.jsx`, `frontend/src/components/GoogleLoginButton.jsx`, `frontend/src/pages/auth/UserLogin.jsx`, `frontend/src/pages/food-partner/Dashboard.jsx`, `frontend/src/pages/food-partner/CreateFood.jsx`, `frontend/src/routes/AppRoutes.jsx`
- Tested: curl 30/30 (admin login role, user ↔ admin routes blocked both ways, stats, pending partner can't upload, approve / unapprove + bad body, report reasons / duplicate / partner blocked, reports grouped with reasons, dismiss, user search incl. special characters, admin not listed, ban blocks cookie + `/me` + login, admin can't be banned, unban, remove video also deletes its comments and reports, remove again 404). Browser 19/19 with three browsers (user reports → toast, second report refused, pending partner banner on dashboard + upload page, admin login → /admin, stats, approve → partner gets live toast and banner disappears, report listed → dismiss, ban → banned user sees message → unban, admin / user sent to their own home page). Lint clean.
- Fixed during testing: accounts created before this feature have no `role` saved, so the admin user list and stats missed them — those queries now use "not admin" (`$ne`).

### 2026-12-03 — Phase 5.9: Google login
- What changed: **Continue with Google** for users with Google Identity Services. Backend: new `googleLoginUser` — checks Google's ID token with `google-auth-library` (signature + `audience` = our client id), needs a verified Google email, then finds the user by `googleId`, or **links** Google to an existing account with the same email, or creates a new account (no password, email already verified, Google photo as avatar), and logs in with the normal cookie. Step-by-step comment explains the flow. Users get a `googleId` field. Google-only accounts trying to log in with a password, or to change their password, get a clear message (they can set one with "Forgot password?"). Frontend: `GoogleLoginButton` (loads Google's script only on the login/register pages, Google draws its own button, the credential goes to our backend), shown under the form on the user login and register pages with an "or" divider; **hidden when `VITE_GOOGLE_CLIENT_ID` is empty**. Partners keep email + password.
- New npm package: `google-auth-library` (backend) — verifies Google ID tokens.
- New .env variables: backend `GOOGLE_CLIENT_ID`, frontend `VITE_GOOGLE_CLIENT_ID` (the same OAuth "Web application" client id; add `http://localhost:5173` to its Authorized JavaScript origins). Both added to the `.env.example` files.
- New endpoint: `POST /api/auth/user/google` `{ credential }`.
- Files: `backend/src/controllers/auth.controller.js`, `backend/src/routes/auth.routes.js`, `backend/src/models/user.model.js`, `backend/src/controllers/user.controller.js`, `backend/.env.example`, `backend/package.json`, `frontend/src/components/GoogleLoginButton.jsx` (new), `frontend/src/api/auth.js`, `frontend/src/pages/auth/UserLogin.jsx`, `frontend/src/pages/auth/UserRegister.jsx`, `frontend/src/styles/auth-shared.css`, `frontend/.env.example`
- Tested: curl 11/11 with Google's token check replaced by a stand-in (not set up → 503, bad token → 401, missing credential, unverified Google email refused, new account created + verified + photo, cookie works, password login and change password on a Google account give a clear message, signing in again doesn't create a duplicate, an existing email account gets linked and keeps its name and password). Browser 9/9 with a stand-in for Google's script (button + divider on login and register, initialised with the client id, sign-in → feed + welcome toast, no verify banner, no button for partners) and the button is hidden when no client id is set. Lint clean.
- Note: to use real Google sign-in, create an OAuth client id in Google Cloud Console and put it in both `.env` files.

### 2026-12-03 — Phase 5.8: Forgot password + email verification
- What changed: New `services/email.service.js` (Nodemailer): uses the SMTP server from `.env` if set, otherwise a free **Ethereal** test inbox (emails aren't really delivered; a preview link is printed in the terminal). New `utils/token.utils.js`: random 32-byte tokens; **only a SHA-256 hash is saved** in the database. Users and partners get `isEmailVerified` + token/expiry fields (`select: false`, so they are never sent to the browser). New `authAnyMiddleware` (works for users and partners). Controllers: registration emails a verify link in the background (24 h), `resendVerification`, `verifyEmail`, `forgotPassword` (30-minute link; **same answer whether the email exists or not**, so the form can't be used to find accounts), `resetPassword` (link works once; also marks the email verified). In development the API also returns `emailPreviewUrl` so you can open the test email (never in production). Frontend: **Forgot password?** link on both login pages, new **Forgot password**, **Reset password** (new + confirm, strength bar) and **Verify email** pages, `VerifyEmailBanner` (with Resend) on the user profile and the partner dashboard. Demo accounts are marked verified in `seed.js`.
- New npm package: `nodemailer` (backend) — sends the emails.
- New .env variables (backend, added to `.env.example`): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` — all optional in development (empty `SMTP_HOST` = Ethereal test inbox).
- New endpoints: `POST /api/auth/send-verification` (user or partner), `POST /api/auth/verify-email`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` (body has `role: "user" | "partner"`).
- Files: `backend/src/services/email.service.js` (new), `backend/src/utils/token.utils.js` (new), `backend/src/models/user.model.js`, `backend/src/models/foodpartner.model.js`, `backend/src/middlewares/auth.middleware.js`, `backend/src/controllers/auth.controller.js`, `backend/src/routes/auth.routes.js`, `backend/seed.js`, `backend/.env.example`, `backend/package.json`, `frontend/src/api/auth.js`, `frontend/src/pages/auth/ForgotPassword.jsx` (new), `frontend/src/pages/auth/ResetPassword.jsx` (new), `frontend/src/pages/auth/VerifyEmail.jsx` (new), `frontend/src/components/VerifyEmailBanner.jsx` (new), `frontend/src/styles/verify-banner.css` (new), `frontend/src/styles/auth-shared.css`, `frontend/src/pages/auth/UserLogin.jsx`, `frontend/src/pages/auth/FoodPartnerLogin.jsx`, `frontend/src/pages/general/UserProfile.jsx`, `frontend/src/pages/food-partner/Dashboard.jsx`, `frontend/src/routes/AppRoutes.jsx`
- Tested: curl 22/22 with real Ethereal emails (token fields never returned by `/me` or the store page, unknown email gets the same answer, bad role, wrong token, token for the other role, short password, reset works, link can't be reused, old password refused / new one works, expired link refused, guest can't resend, verify works once, already-verified can't resend, registration sends an email). Browser 14/14 (forgot → email → reset page → mismatch error → new password → log in; unverified user sees banner → Resend → open link → "Email verified ✓" → banner gone; same link again → "Link not working"; partner link has `?role=partner`). Lint clean.
- Notes: in development the reset/verify emails are opened through the "Open test email" link (or the preview link in the backend terminal). For real emails, put an SMTP server in `.env`.

### 2026-12-03 — Phase 5.7: Ratings & reviews
- What changed: New `review.model.js` (user, food, rating 1–5, optional text up to 300 chars; **unique user + food** = one review per user per dish). Foods store `averageRating` and `ratingsCount`, worked out again with a `$group` aggregation every time a review is added, changed or deleted (rounded to 1 decimal). New `review.controller.js`: `getReviews` (public, + your own review when logged in), `saveReview` (upsert: posting again updates your review), `deleteReview`. Store page API returns the **restaurant rating** (average of all ratings of all its dishes, weighted by count). Deleting a dish also deletes its reviews. Frontend: `api/review.js`, reusable `StarRating` (shows stars, or lets you pick 1–5 with buttons), `ReviewsDrawer` (same sliding panel as comments: big average, star picker + text, Post / Update / Delete, list of reviews; your own review is pre-filled), **★ 4.3 (12)** / **★ Rate** chip on every reel, **★ 4.3 · 12 ratings** on the store page.
- New endpoints: `GET /api/reviews/:foodId` (public), `POST /api/reviews/:foodId` (user), `DELETE /api/reviews/:foodId` (user). Changed: foods include `averageRating` + `ratingsCount`; `GET /api/food-partner/:id` includes `averageRating` + `ratingsCount`.
- Files: `backend/src/models/review.model.js` (new), `backend/src/controllers/review.controller.js` (new), `backend/src/routes/review.routes.js` (new), `backend/src/app.js`, `backend/src/models/food.model.js`, `backend/src/controllers/food.controller.js`, `backend/src/controllers/food-partner.controller.js`, `frontend/src/api/review.js` (new), `frontend/src/components/StarRating.jsx` (new), `frontend/src/components/ReviewsDrawer.jsx` (new), `frontend/src/styles/star-rating.css` (new), `frontend/src/styles/reviews-drawer.css` (new), `frontend/src/components/ReelItem.jsx`, `frontend/src/styles/reels.css`, `frontend/src/pages/food-partner/Profile.jsx`, `frontend/src/styles/profile.css`
- Tested: curl 16/16 (guest list, rating 0 and 3.5 refused, 5 → avg 5, second user 4 → 4.5, update to 2 keeps 2 reviews → 3, third user → 3.7, your review returned, food and store show 3.7 (3), partner blocked, too long, missing dish, delete → 4.5, delete again 404, all deleted → 0). Browser 14/14 (chip "Rate", no stars → message, post 4 → 4.0 + listed, update to 5 keeps 1 review, chip updates, form pre-filled on reopen, store shows "★ 5.0 · 1 rating", delete → back to "Rate"). Lint clean.

### 2026-12-03 — Phase 5.6: Location + "Restaurants near me"
- What changed: Food partners have a `location` (GeoJSON Point, `[longitude, latitude]`) with a **`2dsphere` index**. New `updatePartnerLocation` (checks the numbers are on the map) and `getNearbyPartners` (`$geoNear` aggregation: closest first, distance in metres, radius default 10 km / max 50 km, at most 30 results, only public fields). Frontend: `utils/getCurrentPosition.js` (browser geolocation wrapped in a promise, friendly message if blocked), new **Restaurants near me** page (`/nearby`, users) with 5 / 10 / 25 km choice (remembers the position, so changing the distance doesn't ask again), cards with photo, address and distance ("1.3 km"), linking to the store; **📍 Restaurants near me** link on the Search page; store owners get a **Use my current location** button in the About tab of their store page. Demo partner gets a Bengaluru location in `seed.js`.
- New endpoints: `PATCH /api/food-partner/me/location` (partner), `GET /api/food-partner/nearby?lat=&lng=&km=` (public).
- Files: `backend/src/models/foodpartner.model.js`, `backend/src/controllers/food-partner.controller.js`, `backend/src/routes/food-partner.routes.js`, `backend/seed.js`, `frontend/src/api/partner.js`, `frontend/src/utils/getCurrentPosition.js` (new), `frontend/src/pages/general/NearMe.jsx` (new), `frontend/src/styles/near-me.css` (new), `frontend/src/pages/general/Search.jsx`, `frontend/src/pages/food-partner/Profile.jsx`, `frontend/src/styles/profile.css`, `frontend/src/routes/AppRoutes.jsx`
- Tested: curl 11/11 (missing / off-map values, user blocked, save, store 1.3 km away found, 1 km radius finds nothing, Pune store only found from Pune, radius capped at 50 km, bad lat, no private fields, store page still works). Browser 11/11 with a fake device location (Search link, store listed with "1.3 km", far store hidden, radius change reuses position, card opens store, blocked permission shows a clear message, owner sees "Set ✓" and can update). Lint clean.

### 2026-12-03 — Phase 5.5: Real-time notifications (Socket.io)
- What changed: New `backend/src/socket.js` (all socket code in one file, with a step-by-step comment): reads the login cookie on connect (guests are refused), puts every tab of an account in its own room (`user:<id>` / `partner:<id>`), and exports `notifyUser` / `notifyPartner` (do nothing if sockets aren't started, so controllers can't crash because of them). `server.js` now creates the http server itself so Socket.io can share it. Events: **`order:new`** → partner (cash orders at once, online orders after the payment is verified), **`order:status`** → user when the partner moves the order on, **`food:liked`** and **`food:commented`** → partner. Frontend: one small helper `src/socket.js` (`connectSocket` / `disconnectSocket`, one shared connection), `SocketNotifications` component in `App.jsx` shows every event as a toast and closes the connection on logout / account change; the partner Orders page adds new orders to the top live, the user Orders page updates the status live.
- New npm packages: `socket.io` (backend), `socket.io-client` (frontend) — real-time messages from server to browser.
- Files: `backend/src/socket.js` (new), `backend/server.js`, `backend/src/controllers/order.controller.js`, `backend/src/controllers/food.controller.js`, `backend/src/controllers/comment.controller.js`, `backend/package.json`, `frontend/src/socket.js` (new), `frontend/src/components/SocketNotifications.jsx` (new), `frontend/src/App.jsx`, `frontend/src/pages/food-partner/PartnerOrders.jsx`, `frontend/src/pages/general/Orders.jsx`, `frontend/package.json`
- Tested (two browsers side by side, partner + user): new order → partner toast and order at the top of the list instantly; partner marks Preparing → user toast and card updates without reload; like → partner toast; comment → partner toast; after logout the tab gets nothing; a socket without a login cookie is refused ("Please login first"). No console errors, lint clean.

### 2026-12-03 — Phase 5.4: Partner orders page
- What changed: New `getPartnerOrders` (orders for your restaurant, newest first; **online orders only appear once paid** so a restaurant never cooks an unpaid order; `?status=active` / `Delivered`) and `updateOrderStatus` (only the owning partner; the new status must be **exactly the next step** — no skipping, no going back; unpaid online orders can't be moved). The list of statuses lives in one place (`ORDER_STATUSES` in `order.model.js`). Frontend: new **Orders** page for partners (`/partner/orders`) with Active / Delivered / All tabs, the same `OrderCard` as users (title = customer name) and a **Mark as <next step>** button; delivered orders leave the Active tab. **Orders** link added to the partner nav.
- New endpoints: `GET /api/orders/partner?status=` (partner), `PATCH /api/orders/:id/status` (partner).
- Files: `backend/src/controllers/order.controller.js`, `backend/src/routes/order.routes.js`, `frontend/src/api/order.js`, `frontend/src/pages/food-partner/PartnerOrders.jsx` (new), `frontend/src/styles/orders.css`, `frontend/src/components/PartnerNav.jsx`, `frontend/src/routes/AppRoutes.jsx`
- Tested: curl 13/13 (list + customer name, skip step refused, bad status, other partner 403, user 403, Pending → Preparing → Out for delivery → Delivered, after Delivered refused, 3 filters, other partner sees none, unpaid online order hidden and can't be moved). Browser 10/10 (list, customer name, each step updates pill + button, delivered leaves Active, Delivered tab, no button when delivered, 5 nav labels fit at 375px, user's orders page shows Delivered). Lint clean.

### 2026-12-03 — Phase 5.3: Razorpay payments (test mode)
- What changed: New `services/payment.service.js` — all Razorpay code in one file, with a step-by-step comment explaining the payment flow: `isPaymentConfigured`, `createRazorpayOrder` (amount in paise), `isValidSignature` (HMAC-SHA256 of `order_id|payment_id` with the secret key, compared with `timingSafeEqual`). Orders now take `paymentMethod: "cod" | "online"` (online is refused with 503 if the keys are not set, so no unpayable orders are created) and store `razorpayOrderId` / `razorpayPaymentId`. New `payOrder` (creates the Razorpay order once, reuses it on retry, only sends the PUBLIC key to the browser) and `verifyPayment` (checks the signature against the Razorpay order id **we saved**, not one from the browser; wrong signature → `Failed`, right one → `Paid`). Frontend: `utils/payWithRazorpay.js` (loads Razorpay's checkout script only when paying, opens the popup, sends the result to the backend to verify), **Cash on delivery / Pay online** choice on the Cart page, **Pay now** button on unpaid online orders in the orders page.
- New npm package: `razorpay` (backend) — the official SDK to create Razorpay orders.
- New .env variables (backend, added to `.env.example`): `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` — TEST keys from dashboard.razorpay.com (Test mode → API Keys). Leave empty to allow only cash on delivery.
- New endpoints: `POST /api/orders/:id/pay` (user), `POST /api/orders/:id/verify-payment` (user). Changed: `POST /api/orders` accepts `paymentMethod`.
- Files: `backend/src/services/payment.service.js` (new), `backend/src/models/order.model.js`, `backend/src/controllers/order.controller.js`, `backend/src/routes/order.routes.js`, `backend/.env.example`, `backend/package.json`, `frontend/src/utils/payWithRazorpay.js` (new), `frontend/src/api/order.js`, `frontend/src/pages/general/Cart.jsx`, `frontend/src/styles/cart.css`, `frontend/src/pages/general/Orders.jsx`
- Tested: curl 12/12 (no keys → 503, bad method, fake key → Razorpay "Authentication failed" handled as 502, saved Razorpay id reused, partner blocked, wrong signature → Failed, valid signature for a different payment id refused, correct signature → Paid, pay again refused, bad id, cash order refused). Browser 10/10 with a stand-in for the popup (payment choice, start error → toast + orders page, Pay now shown, closing popup keeps Pay now, popup receives key / order id / amount / email, paid → "Paid online" and Pay now gone). Lint clean.
- Note: real popup payments need your own Razorpay **test** keys in `backend/.env`; test cards/UPI from Razorpay's docs then work without real money.

### 2026-12-03 — Phase 5.2: Orders
- What changed: New `order.model.js` (user, foodPartner, items with food/name/price/quantity, total, address, status `Pending → Preparing → Out for delivery → Delivered`, paymentMethod `cod`/`online`, paymentStatus `Pending`/`Paid`/`Failed`, timestamps). New `order.controller.js` with `placeOrder` (checks every item, **looks up names and prices in the database — never trusts prices sent by the browser**, all dishes must be from one restaurant, quantity 1–20, address 10–300 chars) and `getMyOrders`. Frontend: `api/order.js`, delivery address + **Place order** (cash on delivery) on the Cart page, new **Your orders** page (`/orders`) with a reusable `OrderCard` (items, total, payment, 4-step progress bar, address), **My orders** button on the profile page.
- New endpoints: `POST /api/orders` (user), `GET /api/orders/mine` (user).
- Files: `backend/src/models/order.model.js` (new), `backend/src/controllers/order.controller.js` (new), `backend/src/routes/order.routes.js` (new), `backend/src/app.js`, `frontend/src/api/order.js` (new), `frontend/src/components/OrderCard.jsx` (new), `frontend/src/pages/general/Orders.jsx` (new), `frontend/src/styles/orders.css` (new), `frontend/src/utils/orderStatuses.js` (new), `frontend/src/pages/general/Cart.jsx`, `frontend/src/styles/cart.css`, `frontend/src/routes/AppRoutes.jsx`, `frontend/src/pages/general/UserProfile.jsx`
- Tested: curl 9/9 (order placed with total worked out by the server — a fake `total: 1` sent by the client was ignored, empty cart, quantity 0, short address, dish from another restaurant, missing dish, partner blocked, guest blocked, history). Browser 7/7 (address check, place order → /orders, order shows dish × 2 and Pending, cart emptied, profile link). Lint clean.

### 2026-12-03 — Phase 5.1: Cart
- What changed: New `CartContext` (React Context + `localStorage`, no backend): add to cart, change quantity, remove, empty, item count and total worked out from the items. **One restaurant per cart:** adding a dish from another restaurant asks first (`window.confirm`) and only replaces the cart if the user says OK. The cart is emptied when nobody (or a partner) is logged in, so it is cleared on logout. **Add to cart** button on reels (users only, dishes with a price). New **Cart** page (`/cart`) with − / + quantity, remove, total, empty cart. **Cart** link with a number badge in the bottom nav. `.visually-hidden` moved into the global `App.css` so every page can use it.
- Files: `frontend/src/context/CartContext.jsx` (new), `frontend/src/pages/general/Cart.jsx` (new), `frontend/src/styles/cart.css` (new), `frontend/src/components/ReelItem.jsx`, `frontend/src/styles/reels.css`, `frontend/src/components/BottomNav.jsx`, `frontend/src/styles/bottom-nav.css`, `frontend/src/App.jsx`, `frontend/src/App.css`, `frontend/src/routes/AppRoutes.jsx`
- Tested (Edge, phone size): add → toast + badge, add again → quantity 2, cart page lists dish, total = price × quantity, survives refresh, − to 0 → empty state and badge gone; dish from another restaurant → asks, Cancel keeps the old cart, OK replaces it; logout empties the cart. No console errors, lint clean.

### 2026-12-03 — Phase 4: wrap-up
- Full browser regression test (31 checks, now including the comments drawer) passed after fixing one bug it found: on phones the new Comments button sat under the reel's text area and could not be tapped — the buttons now sit above it (`reels.css`, commit 36905d2).
- `seed.js` now also removes demo comments, follows and anything attached to the demo dishes before re-creating them.
- Test data cleaned up: two test accounts deleted, the one test view on your own "sushi" dish reset to 0, all test images deleted from ImageKit, demo data re-seeded.
- Files: `frontend/src/styles/reels.css`, `backend/seed.js`, `PROJECT_PLAN.md`

### 2026-12-03 — Phase 4.9: View tracking + Trending
- What changed: New `addView` controller (`$inc` so views sent at the same moment are all counted). Feed accepts `?feed=trending`: most viewed first, top 30 in one go (`nextCursor: null`, because cursor pages only work when sorting by `_id`). Frontend: `recordView()` API; `ReelItem` counts **one view per reel after 3 seconds of playback** (built into the reel, so it works on every page that shows reels); third feed tab **Trending**.
- New endpoint: `POST /api/food/:id/view` (user). Changed: `GET /api/food?feed=trending`.
- Files: `backend/src/controllers/food.controller.js`, `backend/src/routes/food.routes.js`, `frontend/src/api/food.js`, `frontend/src/components/ReelItem.jsx`, `frontend/src/pages/general/Home.jsx`
- Tested: curl — trending sorted by views (210, 175, 140, …), view counted, 400 bad id, 404 missing food, 401 not logged in, 5 views sent at the same moment → +5. Browser (visible Edge window) — 0 views before 3 s, 1 view after, still 1 on the same reel at 9 s; Trending tab shows the most viewed dish first. Build + lint clean.
- Notes: a view is counted once per reel each time the feed is opened; there is no per-user limit yet (could be added later if needed).

### 2026-12-03 — Phase 4.8: Follow restaurants
- What changed: New `follow.model.js` (user + food partner, unique pair); `followersCount` on food partners. New `authOptionalUserMiddleware` (sets `req.user` when a user is logged in, never blocks) so the public store page can return `isFollowing`. `toggleFollow` controller (follow / unfollow with one call, like likes). Feed accepts `?feed=following` (only restaurants you follow, still cursor-paginated). Frontend: `toggleFollow()` API, Follow / Following ✓ button and a **followers** stat on the store page (users only), **For You / Following** tabs floating over the feed (switching tabs reloads from the top and ignores late answers from the old tab), friendly empty state on Following with a "Find restaurants" button.
- New endpoints: `POST /api/food-partner/:id/follow` (user). Changed: `GET /api/food-partner/:id` returns `followersCount` + `isFollowing`; `GET /api/food?feed=following`.
- Files: `backend/src/models/follow.model.js`, `backend/src/models/foodpartner.model.js`, `backend/src/middlewares/auth.middleware.js`, `backend/src/controllers/food-partner.controller.js`, `backend/src/routes/food-partner.routes.js`, `backend/src/controllers/food.controller.js`, `frontend/src/api/partner.js`, `frontend/src/api/food.js`, `frontend/src/pages/food-partner/Profile.jsx`, `frontend/src/styles/profile.css`, `frontend/src/pages/general/Home.jsx`, `frontend/src/styles/reels.css`
- Tested: curl 9/9 (guest profile, empty following feed, follow → count 1 + isFollowing, following feed only has followed restaurant, unfollow, partner blocked, bad id). Browser 5/5 (empty Following tab, follow updates count, button state, survives refresh, Following tab shows dishes); no errors. Build + lint clean.
- Fixed during testing: the 4 store stats overlapped on a 375px phone — labels are smaller on small screens now (checked: no overlap).

### 2026-12-03 — Phase 4.7: User profile + partner photo and banner
- What changed:
  - **Backend:** `avatar` / `avatarFileId` on users, `avatar`, `coverImage` and their file ids on food partners. New `middlewares/upload.middleware.js` (`uploadImage`: images only, max 5 MB). New `user.controller.js` + `user.routes.js` (`/api/user`, every route needs a user login): liked foods, change name, upload photo (old photo deleted from ImageKit), change password (current password checked). `food-partner.controller.js` gets `uploadPartnerAvatar` / `uploadPartnerCover` (one shared function). `addLikedAndSaved` moved to `utils/food.utils.js` (used by two controllers now). Login responses, `/me`, the feed and search now include avatars; file ids are never sent to the browser.
  - **Frontend:** new `UserProfile` page (`/profile`): photo with Edit (upload), edit name, change password (with strength meter), log out, grid of liked dishes that open as reels. New shared `FoodGrid` + `ReelViewer` components (Search now uses them too) and `food-grid.css`. `api/user.js`, partner image functions in `api/partner.js`. User nav: Logout replaced by **Profile** (shows your photo). Store page shows the uploaded photo / banner; the owner gets "Change photo" / "Change banner" buttons. Reels show the store photo in the top bar.
- New endpoints: `GET /api/user/me/likes`, `PATCH /api/user/me`, `POST /api/user/me/avatar`, `PATCH /api/user/me/password` (user); `POST /api/food-partner/me/avatar`, `POST /api/food-partner/me/cover` (partner).
- Files: `backend/src/models/user.model.js`, `backend/src/models/foodpartner.model.js`, `backend/src/middlewares/upload.middleware.js`, `backend/src/utils/food.utils.js`, `backend/src/controllers/user.controller.js`, `backend/src/routes/user.routes.js`, `backend/src/controllers/food-partner.controller.js`, `backend/src/routes/food-partner.routes.js`, `backend/src/controllers/food.controller.js`, `backend/src/controllers/auth.controller.js`, `backend/src/app.js`, `frontend/src/api/user.js`, `frontend/src/api/partner.js`, `frontend/src/pages/general/UserProfile.jsx`, `frontend/src/styles/user-profile.css`, `frontend/src/components/FoodGrid.jsx`, `frontend/src/components/ReelViewer.jsx`, `frontend/src/styles/food-grid.css`, `frontend/src/pages/general/Search.jsx`, `frontend/src/styles/search.css`, `frontend/src/components/BottomNav.jsx`, `frontend/src/styles/bottom-nav.css`, `frontend/src/pages/food-partner/Profile.jsx`, `frontend/src/styles/profile.css`, `frontend/src/components/ReelItem.jsx`, `frontend/src/styles/reels.css`, `frontend/src/routes/AppRoutes.jsx`
- Tested: curl 16/16 (liked list, rename, empty name, non-image rejected, upload + replace photo, wrong / short / correct password change, login with new password, partner banner + photo, public profile hides file ids, user blocked from partner upload, feed includes store photo, no ImageKit delete errors). Browser 10/10 (profile, liked grid, rename, photo upload shows in page and nav, wrong-password toast, open liked dish as reel, log out, owner buttons, banner upload). All test images deleted from ImageKit afterwards. Build + lint clean.
- Fixed during testing: `/api/auth/me` was also sending `avatarFileId` — now hidden.

### 2026-12-03 — Phase 4.6: Infinite scroll
- What changed: `getFoodItems` now uses **cursor pagination** — `?limit=` (default 10, max 30) and `?cursor=<_id of the last food>`; asks for one extra item to know if there is another page; returns `nextCursor` (null at the end); 400 for a bad cursor. Frontend: `getFoodItems(cursor, limit)`; `ReelFeed` gets `onEndReached` + `isLoadingMore` and watches an invisible end marker with an IntersectionObserver (starts loading one screen early) and shows "Loading more dishes..."; `Home` keeps `nextCursor`, loads 5 at a time and appends new pages.
- Changed endpoint: `GET /api/food?limit=&cursor=` now returns `{ foodItems, nextCursor }`.
- Files: `backend/src/controllers/food.controller.js`, `frontend/src/api/food.js`, `frontend/src/components/ReelFeed.jsx`, `frontend/src/pages/general/Home.jsx`, `frontend/src/styles/reels.css`
- Tested: curl — 3 + 3 + 1 items with no repeats or gaps, `nextCursor` null at the end, bad cursor 400, limit capped at 30. Browser — 5 reels on load, scrolling fetches the next page once, 7 reels, 0 duplicates, no errors. Build + lint clean.

### 2026-12-03 — Phase 4.5: Search and filters
- What changed: Food model gets a weighted **text index** (name 10, tags 5, category 3, description 1) and an index on `foodPartner`. New `searchFoods` controller: builds the filter step by step from `q` (text index OR restaurant name match, with special characters escaped), `category`, `isVeg`, `minPrice` / `maxPrice`; max 50 results. The isLiked / isSaved code is now a shared helper `addLikedAndSaved()`. Frontend: new `hooks/useFoodActions.js` (shared like / save logic, Home now uses it), `searchFoods()` API, new `Search` page — 400 ms debounced input, category chips, veg / non-veg chips, "up to ₹" price filter, clear all, results grid, tap a result to open the reels from that dish with a Back button. Search link added to the user nav.
- New endpoint: `GET /api/food/search?q=&category=&isVeg=&minPrice=&maxPrice=` (user).
- Files: `backend/src/models/food.model.js`, `backend/src/controllers/food.controller.js`, `backend/src/routes/food.routes.js`, `frontend/src/hooks/useFoodActions.js`, `frontend/src/api/food.js`, `frontend/src/pages/general/Search.jsx`, `frontend/src/styles/search.css`, `frontend/src/pages/general/Home.jsx`, `frontend/src/components/BottomNav.jsx`, `frontend/src/routes/AppRoutes.jsx`
- Tested: curl 13/13 (word, stemmed word "bowls", tag, restaurant name, category word, veg, non-veg, max price, combined filters, special characters, no results, partner blocked). Browser: typing "bowl" quickly sends **1** request (debounce works), veg + price filters, open result as reel and go back; no errors. Build + lint clean.
- Notes: MongoDB text search matches whole words (with stemming), so "chee" won't find "Cheesy" until the word is complete; restaurant names do match partial text.

### 2026-12-03 — Phase 4.4: Partner analytics
- What changed: `recharts` added (needed for charts). New `DishStatsChart` component: horizontal bar chart, one bar per dish, biggest first, with a Views / Likes / Saves switch, value labels at the bar ends and a hover tooltip. Dashboard shows four total tiles (views, likes, saves, comments) and the chart above the dish list. New `--color-chart` theme colour (#ea580c light / #f4700f dark) — checked with the data-viz palette validator for contrast and lightness on both backgrounds. The Dashboard page is loaded with `React.lazy` so the chart library (~440 kB) is only downloaded by partners; main bundle back to ~318 kB (no size warning).
- Files: `frontend/package.json`, `frontend/package-lock.json`, `frontend/src/components/DishStatsChart.jsx`, `frontend/src/styles/dish-stats-chart.css`, `frontend/src/pages/food-partner/Dashboard.jsx`, `frontend/src/routes/AppRoutes.jsx`, `frontend/src/styles/theme.css`
- Tested: screenshots of the dashboard in light / dark, mobile / desktop with a bar hovered, edit pop-up opened; no console errors. Build + lint clean.

### 2026-12-03 — Phase 4.3: Partner dashboard
- What changed: Uploads now save ImageKit's `videoFileId`; `storage.service.js` gets `deleteFile()`. `food.controller.js` gets two small helpers shared by create / edit (`checkFoodDetails`, `getFoodDetails`), `findOwnFood` (owner check), and `getMyFoods`, `updateFood`, `deleteFood` (also deletes the ImageKit video and the food's likes, saves and comments). Frontend: new `Dashboard` page (dish list with thumbnail, price, veg mark, views / likes / saves / comments, Edit, Delete with confirm), `EditFoodModal` pop-up, `utils/foodOptions.js` (shared category list). Dashboard is now the partner home page (login, register, upload, redirects) and the first link in `PartnerNav`. Bottom nav columns now fit any number of links.
- New endpoints: `GET /api/food/mine`, `PATCH /api/food/:id`, `DELETE /api/food/:id` (partner, own food only).
- Files: `backend/src/services/storage.service.js`, `backend/src/models/food.model.js`, `backend/src/controllers/food.controller.js`, `backend/src/routes/food.routes.js`, `frontend/src/api/food.js`, `frontend/src/utils/foodOptions.js`, `frontend/src/pages/food-partner/Dashboard.jsx`, `frontend/src/components/EditFoodModal.jsx`, `frontend/src/styles/dashboard.css`, `frontend/src/styles/edit-food-modal.css`, `frontend/src/pages/food-partner/CreateFood.jsx`, `frontend/src/components/PartnerNav.jsx`, `frontend/src/components/ProtectedRoute.jsx`, `frontend/src/components/GuestRoute.jsx`, `frontend/src/pages/auth/FoodPartnerLogin.jsx`, `frontend/src/pages/auth/FoodPartnerRegister.jsx`, `frontend/src/routes/AppRoutes.jsx`, `frontend/src/styles/bottom-nav.css`
- Tested (curl): list own foods, 403 for users, edit (price / tags saved), 400 empty name, 403 editing / deleting another partner's food, 400 bad id. **Real ImageKit round trip:** uploaded a 1.9 MB sample video, `videoFileId` saved, deleted through the API → 200, its like and comment removed, no ImageKit error (nothing left in ImageKit). Build + lint clean.
- Notes: foods uploaded before this change have no `videoFileId`, so deleting them removes the food but leaves the old video file in ImageKit.

### 2026-12-03 — Phase 4.2: Comments
- What changed: New `comment.model.js` (user, food, text ≤ 300, index on food + date), `comment.controller.js` (`getComments`, `addComment`, `deleteComment` — only your own) and `comment.routes.js` mounted at `/api/comments`. Food gets `commentsCount`. Frontend: `api/comment.js`, `utils/timeAgo.js`, new `CommentsDrawer` bottom sheet (list, add, delete own, Escape / backdrop to close); comment button is back on every reel.
- New endpoints: `GET /api/comments/:foodId` (public), `POST /api/comments/:foodId` (user), `DELETE /api/comments/:commentId` (user, own).
- Files: `backend/src/models/comment.model.js`, `backend/src/controllers/comment.controller.js`, `backend/src/routes/comment.routes.js`, `backend/src/models/food.model.js`, `backend/src/app.js`, `frontend/src/api/comment.js`, `frontend/src/utils/timeAgo.js`, `frontend/src/components/CommentsDrawer.jsx`, `frontend/src/styles/comments-drawer.css`, `frontend/src/components/ReelItem.jsx`, `frontend/src/pages/general/Saved.jsx`, `frontend/src/styles/reels.css`
- Tested (curl, 10/10): empty list, 401 without login, 400 empty text, 403 for partner, add + count +1, list with user name, 403 deleting someone else's comment, delete own + count back to 0. Build + lint clean.

### 2026-12-03 — Phase 4.1: Food model additions
- What changed: Food model gets `isVeg` (true / false / not set) and `views` (default 0). `price`, `category`, `tags` were already added in Phase 3. `createFood` saves `isVeg`. Upload form has a Veg / Non-veg switch; reels show the green / red veg mark next to the dish name. Seed dishes have `isVeg` and some starting `views`.
- Files: `backend/src/models/food.model.js`, `backend/src/controllers/food.controller.js`, `backend/seed.js`, `frontend/src/pages/food-partner/CreateFood.jsx`, `frontend/src/components/ReelItem.jsx`, `frontend/src/pages/general/Saved.jsx`, `frontend/src/styles/create-food.css`, `frontend/src/styles/theme.css`
- Tested: feed returns `isVeg` / `views`; build + lint clean.

### 2026-12-03 — Phase 3: UI redesign
- What changed:
  - **Theme (`theme.css`):** new warm orange palette — `--color-brand` #f97316 for decoration, `--color-accent` #c2410c for buttons/links (5.2:1 contrast with white text); dark theme uses #fb923c with dark button text (7.7:1). New variables: `--color-on-accent`, `--color-accent-soft`, like/save colours, skeleton colours, `--radius-lg`, `--nav-height`, `--sidebar-width`. Global `:focus-visible` ring and reduced-motion support.
  - **Font + theme switching (`index.html`):** Inter from Google Fonts; small script sets `<html data-theme>` from localStorage (or the system setting) before the page draws. New `ThemeToggle` button (top-right on every page) saves the choice.
  - **Branding:** `Logo` component (bowl + play icon + "eatscroll"), new favicon.
  - **Landing page** at `/` for logged-out visitors (hero, phone mockup playing a food video, For Diners / For Restaurants cards, how-it-works). **Feed moved to `/feed`** (routes, nav, redirects, login pages updated).
  - **Reels:** split into `ReelFeed` (autoplay + shared mute) and new `ReelItem` (one reel). Restaurant avatar + name at the top, mute button, dish name + ₹ price chip + category chip, "...more" description, **double-tap to like** with heart pop animation, **single tap mutes / unmutes**, thin progress bar.
  - **Skeletons + empty states:** new `ReelSkeleton`, `ProfileSkeleton`, `EmptyState` (drawing + message + optional button) used on feed, saved and store pages.
  - **Auth pages:** logo, `AuthRoleToggle` (User / Food partner segmented switch), field-level errors checked before sending, `PasswordInput` with show / hide and strength meter on register pages, spinner on submit. Inline styles on ChooseRegister / register pages moved to CSS.
  - **Upload page:** price, category (dropdown), tags, 300-character counter, 100 MB check in the browser, **real upload progress bar** (`onUploadProgress` in `api/food.js`).
  - **Store page:** cover banner, avatar overlapping it, stats, Videos / About tabs (address, phone, contact, joined date, Google Maps link), video thumbnails with hover preview and name / likes caption, empty state with "Upload a dish" for the owner.
  - **Desktop (≥ 900px):** bottom nav becomes a left sidebar with the logo; reels are a centred phone-sized column; content moves right of the sidebar.
  - Page fade-in on every route change (CSS, instead of framer-motion). Toasts follow the theme.
  - New shared `styles/buttons.css` (`.btn`, `.btn-primary`, `.btn-outline`); removed the clashing `.btn-primary` from `create-food.css`.
  - **Backend:** optional `price`, `category`, `tags` on the Food model; `createFood` saves them and checks price ≥ 0 and description ≤ 300 characters. Seed dishes now have prices and categories.
- Why: Make the app look like a real product for demos, screenshots and interviews.
- Files: `frontend/index.html`, `frontend/public/favicon.svg`, `frontend/src/App.jsx`, `App.css`, `routes/AppRoutes.jsx`, `api/food.js`, components `Logo`, `ThemeToggle`, `AuthRoleToggle`, `PasswordInput`, `ReelItem`, `ReelSkeleton`, `ProfileSkeleton`, `EmptyState` (new), `ReelFeed`, `BottomNav`, `PartnerNav`, `ProtectedRoute`, `GuestRoute`; pages `Landing` (new), `Home`, `Saved`, all `pages/auth/*`, `CreateFood`, `Profile`; styles `theme.css`, `buttons.css`, `landing.css`, `logo.css`, `theme-toggle.css`, `skeleton.css`, `empty-state.css` (new), `reels.css`, `auth-shared.css`, `create-food.css`, `profile.css`, `bottom-nav.css`; `backend/src/models/food.model.js`, `backend/src/controllers/food.controller.js`, `backend/seed.js`
- Tested: `npm run build` + ESLint clean. 28 screenshots in headless Edge (7 pages × mobile 375px / desktop 1440px × light / dark), no console errors. Functional browser test 26/26 passed (adds landing page, double-tap like + heart, single-tap mute, theme toggle survives refresh). curl: negative / text price and 301-char description rejected with 400.
- Notes / follow-ups: Fixed during screenshot review — store name overlapping the banner, landing glow cut off on wide screens, store tiles too tall on desktop (now 4 columns). Avatar / cover image **upload** moved to Phase 4. A real video upload (to see the progress bar fill) was not run, to avoid uploading test files to your ImageKit account — try it once by hand.

### 2026-12-03 — Phase 2: Frontend foundation
- What changed:
  - **Backend:** new `GET /api/auth/me` (`getMe` in `auth.controller.js`) — reads the cookie, returns `{ role, account }` without the password, or 401.
  - **API layer:** `src/api/client.js` (one axios instance, `baseURL` from `VITE_API_URL`, `withCredentials`, plus `getErrorMessage()`), and `src/api/auth.js`, `food.js`, `partner.js` with small named functions. No page uses `axios` or `http://localhost:3000` directly any more.
  - **Auth state:** `src/context/AuthContext.jsx` — `account`, `role`, `loading`, `login()`, `logout()`; calls `/me` once on app load so login survives a refresh. `useAuth()` hook.
  - **Route guards:** `ProtectedRoute` (user-only / partner-only; logged out → right login page, wrong role → own home page) and `GuestRoute` (logged-in people can't open login / register pages).
  - **Navigation:** Logout button in `BottomNav`; new `PartnerNav` (Upload / My Store / Logout). After logout you are sent to the login page. Store page shows the nav that matches who is logged in.
  - **Toasts:** `react-hot-toast` (new package — needed for success / error pop-ups). Toasts for login / register success, logout, upload, save / unsave, and any failed request. Form errors stay as text under the form.
  - **404 page** (`pages/general/NotFound.jsx`) + catch-all route.
  - After uploading, partners go to their own store page (the feed `/` is user-only now).
  - CSS: `.auth-submit` now styles links too (fixes the unstyled buttons on the "Register" choice page), `.page-loading`, logout button style, 3-column bottom nav, bottom space on create-food and profile pages so the nav doesn't cover content.
  - Local `frontend/.env` created with `VITE_API_URL` (git-ignored).
- Why: Login was lost on refresh, pages weren't protected, and API URLs were repeated everywhere.
- Files: `backend/src/controllers/auth.controller.js`, `backend/src/routes/auth.routes.js`, `frontend/package.json`, `frontend/package-lock.json`, `frontend/src/App.jsx`, `frontend/src/App.css`, `frontend/src/api/*.js` (new), `frontend/src/context/AuthContext.jsx` (new), `frontend/src/components/ProtectedRoute.jsx` (new), `frontend/src/components/GuestRoute.jsx` (new), `frontend/src/components/PartnerNav.jsx` (new), `frontend/src/components/BottomNav.jsx`, `frontend/src/routes/AppRoutes.jsx`, `frontend/src/pages/general/NotFound.jsx` (new), all pages in `pages/auth`, `pages/general`, `pages/food-partner`, `frontend/src/styles/auth-shared.css`, `bottom-nav.css`, `create-food.css`, `profile.css`
- Tested: `npm run build` + ESLint clean. Browser test in headless Edge — 21/21 passed: logged-out redirect, wrong-password error, login + toast, **refresh keeps login (user and partner)**, logged-in user kept off login page, user blocked from partner page and partner from user page, like toggle, 404 page, logout + toast + refresh stays logged out, partner nav, My Store stats, styled register links, no console errors.
- Notes / follow-ups: Found and fixed during testing — logging out on the public store page didn't leave the page. Video tiles on the store page show blank until thumbnails are added in Phase 3.

### 2026-12-03 — Phase 1: Frontend bug fixes
- What changed:
  - Login / register pages (user + partner): `try/catch` around the request, backend error message shown in `<p className="error-text">`, `<a href>` replaced with `<Link>`. Removed `console.log`s.
  - CreateFood: upload field renamed to `video`, error message on failure, button shows "Uploading..." and is disabled while uploading (stops double uploads).
  - ReelFeed: shows the dish **name**, heart / bookmark are filled (red / yellow) when liked / saved, "Visit store" uses `foodPartner._id` (partner is now populated), comment button removed until Phase 4.
  - Home: like / save now update `isLiked` / `isSaved` as well as the counts.
  - Saved: unsaving removes the item from the list; dish name is passed through.
  - Profile: fixed `key={v._id}`, removed unused `use` import, real stats (dishes / likes / saves), letter avatar instead of hardcoded Unsplash photo, error message for a bad / missing profile.
  - `index.html`: title "eatscroll - …", new `favicon.svg`; removed `vite.svg`.
- Why: Fix visible bugs and give users feedback when something fails.
- Files: `frontend/index.html`, `frontend/public/favicon.svg`, `frontend/src/components/ReelFeed.jsx`, `frontend/src/pages/auth/*.jsx`, `frontend/src/pages/food-partner/CreateFood.jsx`, `frontend/src/pages/food-partner/Profile.jsx`, `frontend/src/pages/general/Home.jsx`, `frontend/src/pages/general/Saved.jsx`, `frontend/src/styles/auth-shared.css`, `frontend/src/styles/reels.css`, `frontend/src/styles/profile.css`
- Tested: `npm run build` passes, ESLint clean on pages and components.
- Notes / follow-ups: Like / save errors are silently ignored for now — toasts come in Phase 2. Inline styles on the register pages are left for the Phase 3 CSS clean-up.

### 2026-12-03 — Phase 1: Backend bug fixes & security
- What changed:
  - JWT now has `role` (`user` / `partner`) and expires in 7 days. One `cookieOptions` object + `createToken()` helper used by all login / register / logout functions; cookie is `httpOnly`, `sameSite: "lax"`, `secure` in production.
  - Auth middleware: wrong role → 403, deleted account → 401 (fixes the `null` crash in `createFood` when a user token was used).
  - Simple `if` validation: required fields, email has `@`, password ≥ 6 chars, food name + video required, valid ObjectIds.
  - New `middlewares/error.middleware.js`: 404 handler for unknown routes + global error handler (hides 500 details, returns multer errors as 400). Added at the end of `app.js`.
  - Multer: 100 MB limit, video files only, upload field renamed `mama` → `video`.
  - Unique `{ user, food }` index on likes and saves (checked: created in MongoDB). `timestamps` added to Food and FoodPartner.
  - `GET /api/food`: newest first, partner name populated, `isLiked` / `isSaved` added per item.
  - `GET /api/food/save`: always 200 (empty list = `[]`), partner name populated, saves of deleted foods skipped.
  - Like / save: 400 for invalid id, 404 when the food doesn't exist.
  - `GET /api/food-partner/:id` is now public and **no longer sends the password hash** (or login email); adds `totalMeals`, `totalLikes`, `totalSaves`.
  - Logout routes changed from GET to POST.
- Why: Roles could be mixed up, the API crashed on bad input, and the partner profile was leaking the password hash.
- Files: `backend/src/app.js`, `backend/src/controllers/auth.controller.js`, `backend/src/controllers/food.controller.js`, `backend/src/controllers/food-partner.controller.js`, `backend/src/middlewares/auth.middleware.js`, `backend/src/middlewares/error.middleware.js`, `backend/src/models/food.model.js`, `backend/src/models/foodpartner.model.js`, `backend/src/models/likes.model.js`, `backend/src/models/save.model.js`, `backend/src/routes/auth.routes.js`, `backend/src/routes/food.routes.js`, `backend/src/routes/food-partner.routes.js`
- Tested with curl (all passed): validation messages, cookie flags, feed shape, like / save toggle + `isLiked`, empty saved list, invalid / missing food id, user token on partner route (403), partner token on user route (403), upload without file / non-video / old `mama` field / no name (400), public profile without password, bad partner id, unknown route (404), bad JSON (400), logout POST (200) and GET (404).
- Notes / follow-ups: Old login cookies have no `role`, so everyone has to log in again once. Old food items have no `createdAt` (sorting uses `_id`, so order is still correct).

### 2026-12-03 — Phase 0: Project setup & hygiene
- What changed:
  - Root `.gitignore` now ignores `.env`, `node_modules`, `dist`, `vdeos/`, `venv/`.
  - Git: the folder was already a repo (12 commits, `origin` = your GitHub, `upstream` = tutorial repo), so no new `git init`. Baseline commit `58be22f` added the plan files. `.env` was confirmed never committed in any commit.
  - `vdeos/` MP4s removed from git tracking (still on disk). They remain in the OLD commits, so the repo stays ~40 MB unless history is rewritten later (optional).
  - Backend scripts: `npm run dev` (nodemon), `npm start`, `npm run seed`. Added `nodemon` as a dev dependency (needed for auto-restart while coding). `main` now points to `server.js`.
  - `PORT` and `CLIENT_URL` read from `.env` with fallbacks `3000` / `http://localhost:5173`. `.env.example` updated (missing `=` fixed).
  - `connectDB()` returns its promise and exits the process on failure; `server.js` starts listening only after MongoDB connects.
  - New `backend/seed.js`: deletes old demo data, then creates a demo user, demo partner and 6 dishes using the same food videos from public Pexels URLs. Safe to run repeatedly.
  - New `frontend/.env.example` with `VITE_API_URL` (axios calls switch to it in Phase 2).
- Why: Clean repo, no secrets or big files in new commits, one-command setup, demo data for testing and for recruiters.
- Files: `.gitignore`, `backend/package.json`, `backend/package-lock.json`, `backend/server.js`, `backend/src/app.js`, `backend/src/db/db.js`, `backend/.env.example`, `backend/seed.js`, `frontend/.env.example`, `PROJECT_PLAN.md`
- Tested: `npm run seed` (run twice), `npm run dev` → "MongoDB connected" then "Server is running on port 3000", demo user login + `GET /api/food` work, CORS header correct, bad Mongo URL → process exits with code 1.
- Notes / follow-ups: Folder rename to `eatscroll` left to the user. Seed dish names are generic; rename them to match the videos if you like. Nothing has been pushed to GitHub.

### 2026-12-03 — Planning: coding rules + phase prompts
- What changed: Added the "Coding Rules" section, so the code stays beginner-friendly and in its current style. Swapped zod → simple `if` checks, Tailwind → plain CSS, removed TanStack Query and refresh tokens. Added `PHASE_PROMPTS.md` with one prompt per phase.
- Why: User wants the code to stay readable for a beginner and in its existing format.
- Files: `PROJECT_PLAN.md`, `PHASE_PROMPTS.md`

**Entry format**
```
### YYYY-MM-DD — Phase X: <short title>
- What changed: ...
- Why: ...
- Files: path/to/file.js, path/to/other.jsx
- Notes / follow-ups: ...
```

### 2026-12-03 — Planning
- What changed: Created this plan file after reviewing the full codebase. No code changes yet.
- Why: To agree on scope and order before starting.
- Files: `PROJECT_PLAN.md`
