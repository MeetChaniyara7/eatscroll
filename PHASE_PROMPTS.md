# eatscroll — Phase Prompts

Copy one prompt at a time into Claude Code, **in order**. Start the next phase only after the current one is finished and you have tested it.
Every prompt points to `PROJECT_PLAN.md`, which holds the task list, the **Coding Rules**, and the **Change Log**.

Before each phase: commit your work (`git add . && git commit -m "before phase X"`) so you can undo it if needed.

---

## Phase 0 — Project setup & hygiene

```
Read PROJECT_PLAN.md first, especially the "Coding Rules" section, and follow it strictly.
The code must stay beginner-friendly and in the exact style it already has. Do not reformat or restructure code that the task doesn't need.

Do Phase 0 — Project setup & hygiene. Tasks:
1. Create a root .gitignore that ignores: .env, node_modules, dist, vdeos/, venv/ (keep the existing ones working).
2. Run git init in the project root and make a first "baseline" commit of the current code BEFORE any other change. Confirm .env and the vdeos/ MP4s are NOT in the commit.
3. backend/package.json: add nodemon as a dev dependency and add "dev" (nodemon server.js) and "start" (node server.js) scripts.
4. backend: read PORT and CLIENT_URL (CORS origin) from .env, with fallbacks 3000 and http://localhost:5173. Update backend/.env.example (also fix the missing "=" on the last line).
5. frontend: add frontend/.env.example with VITE_API_URL=http://localhost:3000. (Don't change the axios calls yet — that is Phase 2.)
6. backend/src/db/db.js: make connectDB return the promise, exit the process if the connection fails, and in server.js start listening only after the database connects.
7. Add a seed script (backend/seed.js + "seed" npm script) that creates 1 demo user, 1 demo food partner and a few sample dishes with public sample video URLs. Use the existing models and bcrypt like auth.controller.js does. Print the demo login details at the end.

Do NOT rename the project folder — I will do it myself after this phase.
When done: tick the tasks in PROJECT_PLAN.md, set Phase 0 to done in the overview table, add a Change Log entry, check the backend starts with npm run dev, and commit with a clear message. Then give me a short summary and the commands to run the project.
```

---

## Phase 1 — Bug fixes & security

```
Read PROJECT_PLAN.md first, especially the "Coding Rules" section, and follow it strictly.
Keep the code beginner-friendly and in the same style: CommonJS, `async function name(req, res)` controllers, simple `if` checks for validation (no validation libraries), plain axios + useState on the frontend.

Do Phase 1 — Bug fixes & security. Do every task listed under Phase 1 in PROJECT_PLAN.md (Backend and Frontend sections).
Important points:
- Add `role` ("user" / "partner") to the JWT and check it in auth.middleware.js. If the account isn't found, return 401 instead of calling next().
- Put the cookie options in one place so all 4 login/register functions use the same ones.
- The global error handler goes in backend/src/middlewares/error.middleware.js and is added at the end of app.js. Express 5 already passes async errors to it, so don't wrap controllers in try/catch just for that.
- Renaming the upload field "mama" → "video" must be changed in BOTH food.routes.js and CreateFood.jsx.
- For isLiked / isSaved: in getFoodItems, look up the user's likes and saves and add the two booleans to each item. Keep it readable (a simple loop or .map is fine).
- On the frontend, show errors in a simple <p className="error-text"> under the form for now (toasts come in Phase 2).

Do the backend first, then the frontend. After each group of fixes, test the related flow by hand or with curl.
When done: tick the tasks, set Phase 1 to done, add Change Log entries, make sure `npm run build` passes in frontend, and commit. Then list what you fixed and anything you had to skip.
```

---

## Phase 2 — Frontend foundation

```
Read PROJECT_PLAN.md first, especially the "Coding Rules" section, and follow it strictly.
Keep the code beginner-friendly: React Context + useState/useEffect only (no Redux, no React Query), arrow-function components, plain CSS in src/styles/.

Do Phase 2 — Frontend foundation. Do every task listed under Phase 2 in PROJECT_PLAN.md.
Important points:
- src/api/client.js: one axios instance with baseURL from import.meta.env.VITE_API_URL and withCredentials: true.
- src/api/auth.js, food.js, partner.js: small, clearly named functions (e.g. loginUser(email, password)) that the pages call. Replace every hardcoded "http://localhost:3000".
- Backend: add GET /api/auth/me that reads the cookie and returns { role, account } or 401. Follow the same controller style.
- src/context/AuthContext.jsx: holds user, role, loading, and login/logout functions. Call /me once on app load.
- src/components/ProtectedRoute.jsx: takes an allowed role and redirects to the right login page. Show a simple loading message while /me is loading.
- Use react-hot-toast for success/error messages (one new package). Replace the Phase 1 error <p> tags where a toast is clearer, but keep field errors on forms.
- Partner navigation: a simple PartnerNav component in the same style as BottomNav.jsx.
- Add a NotFound page and a catch-all route.

When done: tick the tasks, set Phase 2 to done, add Change Log entries, run `npm run build`, test login → refresh → still logged in, logout, and visiting a partner page as a user. Commit, then summarise.
```

---

## Phase 3 — UI redesign

```
Read PROJECT_PLAN.md first, especially the "Coding Rules" section, and follow it strictly.
Styling stays in plain CSS files in src/styles/ using variables from theme.css. No Tailwind, no CSS-in-JS, no UI component libraries. Move existing inline styles into CSS files. Keep components readable — split a component only when a file becomes hard to follow.

Do Phase 3 — UI redesign. Do every task listed under Phase 3 in PROJECT_PLAN.md.
Design direction:
- Brand name "eatscroll". Pick one warm accent colour (food apps usually use orange/red), and one Google font (Inter or Poppins) loaded in index.html. Define everything as variables in theme.css, keeping dark mode working.
- Make a simple SVG logo and favicon.
- Landing page at "/" for logged-out visitors; the feed moves to "/feed" (update BottomNav, redirects and ProtectedRoute).
- Reel: restaurant name/avatar at top, dish name + price, description that expands with "…more", double-tap like with a heart animation (CSS keyframes), tap to mute/unmute, thin progress bar.
- Skeleton loaders and empty states as small reusable components in src/components/.
- Upload progress bar using axios onUploadProgress.
- Desktop (≥ 900px): reel column centred, sidebar navigation instead of the bottom nav.
- Theme toggle: saves the choice in localStorage, sets a data-theme attribute on <html>.
- Use framer-motion only if it stays simple; otherwise use CSS transitions.
If the Food model needs price/category fields for the UI, add them as optional fields now (full use comes in Phase 4).

When done: tick the tasks, set Phase 3 to done, add Change Log entries, run `npm run build`, check the app on mobile width (375px) and desktop width (1440px), and commit. Then summarise what changed visually.
```

---

## Phase 4 — Core features

```
Read PROJECT_PLAN.md first, especially the "Coding Rules" section, and follow it strictly.
Every new backend feature follows the existing pattern: model in models/, controller functions in controllers/, routes in routes/, registered in app.js. Frontend uses the src/api/ functions, useState/useEffect and plain CSS.

Do Phase 4 — Core features. Do every task listed under Phase 4 in PROJECT_PLAN.md, one feature at a time, in this order:
1. Food model additions (price, category, isVeg, tags, views) + update CreateFood form.
2. Comments (comment.model.js, add/list/delete, commentsCount on food, bottom-sheet drawer component).
3. Partner dashboard: list own dishes, edit, delete (also delete the video from ImageKit — store the ImageKit fileId when uploading).
4. Partner analytics with recharts (one new package): views, likes, saves per dish.
5. Search (MongoDB text index) + filters (category, veg, price) with a debounced search input.
6. Infinite scroll on the feed using cursor pagination (?cursor=<last _id>&limit=10) and IntersectionObserver, like ReelFeed already uses.
7. User profile page: edit name/avatar (avatar upload through the existing storage.service.js), liked dishes, change password.
8. Follow restaurants (follow.model.js), follower count on profile, "For You" / "Following" tabs on the feed.
9. View tracking: count one view after 3 seconds of playback; add a "Trending" sort.

After each feature: test it, tick it, add a Change Log entry, and commit separately (one commit per feature).
When all are done: set Phase 4 to done, run `npm run build`, and summarise with the list of new API endpoints.
```

---

## Phase 5 — Real-world features

```
Read PROJECT_PLAN.md first, especially the "Coding Rules" section, and follow it strictly.
Same patterns as before: models / controllers / routes / middlewares / services on the backend; src/api, pages, components, plain CSS on the frontend. Keep every file easy for a beginner to follow and add short comments explaining each step of payment and socket logic.

Do Phase 5 — Real-world features. Do every task listed under Phase 5 in PROJECT_PLAN.md, one feature at a time, in this order:
1. Cart: kept in React Context + localStorage (no backend needed). One restaurant per cart — ask before replacing the cart if the user adds a dish from another restaurant.
2. Orders: order.model.js (user, foodPartner, items with name/price/quantity, total, status, paymentStatus, timestamps). Place order, user order history page.
3. Razorpay in TEST mode: backend creates the Razorpay order, frontend opens checkout, backend verifies the signature before marking the order paid. Keys come from .env (add them to .env.example). Explain the payment flow in comments.
4. Partner orders page with status updates: Pending → Preparing → Out for delivery → Delivered. Only the owning partner can update.
5. Socket.io: put the socket setup in its own file (backend/src/socket.js). Notify partner on new order, user on status change, partner on likes/comments. Frontend: one small socket helper + toasts.
6. Location: partner location (GeoJSON Point) + 2dsphere index; "Near me" page using the browser geolocation API.
7. Ratings & reviews: review.model.js, one review per user per dish, average rating stored on the food.
8. Forgot password + email verification with Nodemailer and a time-limited token (use a test SMTP like Ethereal in development).
9. Google OAuth login (keep it simple — Google Identity Services on the frontend, verify the ID token on the backend with google-auth-library).
10. Admin: add an "admin" role, an admin page to approve partners and remove reported videos, and a "Report" button on reels.

After each feature: test it, tick it, add a Change Log entry (include any new .env variables), and commit separately.
When all are done: set Phase 5 to done, run `npm run build`, and summarise with new endpoints and new .env variables.
```

---

## Phase 6 — Engineering quality

```
Read PROJECT_PLAN.md first, especially the "Coding Rules" section, and follow it strictly.
The goal is cleaner and safer code WITHOUT making it harder for a beginner to read. Don't introduce new architectural layers, classes, or patterns. Keep the same folders and the same function style.

Do Phase 6 — Engineering quality. Do every task listed under Phase 6 in PROJECT_PLAN.md:
1. Tidy the backend: remove duplicated code (e.g. cookie/token creation used in several places → one small helper function), delete unused imports and console.logs. Don't change behaviour.
2. Security: helmet, express-rate-limit on /api/auth routes, express-mongo-sanitize, CORS origin from .env. Add one comment per line in app.js saying what each one protects against.
3. Optimistic likes/saves with plain useState: update the UI immediately, undo it if the request fails.
4. Backend tests with Jest + Supertest using mongodb-memory-server: auth (register/login/role check), food (create/list), like/save toggle, orders. Keep tests short and readable, one describe block per route file.
5. Frontend tests with Vitest + React Testing Library: ReelFeed renders items and the empty message, login form shows errors.
6. Swagger docs at /api-docs using swagger-jsdoc comments above each route.
7. ESLint + Prettier for backend and frontend — configure Prettier to match the CURRENT code style (check quotes/semicolons/indent in the existing files first) so formatting doesn't rewrite everything.
8. Request logging with morgan in development only.

After each task: run the tests, tick it, add a Change Log entry, and commit.
When done: set Phase 6 to done and show me the test results and how to run them.
```

---

## Phase 7 — Deployment & presentation

```
Read PROJECT_PLAN.md first, especially the "Coding Rules" section, and follow it strictly.

Do Phase 7 — Deployment & presentation. Do the tasks listed under Phase 7 in PROJECT_PLAN.md.
Important points:
- Ask me before doing anything that needs my accounts (MongoDB Atlas, Render, Vercel, GitHub, Razorpay, ImageKit). For those, give me clear step-by-step instructions instead of guessing.
- Production cookies: frontend and backend are on different domains, so the cookie needs sameSite "none" + secure true in production only. Also trust the proxy on Render (app.set("trust proxy", 1)).
- Frontend on Vercel needs a vercel.json rewrite so React Router routes don't 404 on refresh.
- Dockerfile for the backend and a docker-compose.yml (api + mongo) for local use. Comment each line of the Dockerfile.
- GitHub Actions workflow: install, lint, test, and build the frontend on every push and pull request.
- Rewrite README.md for recruiters: one-line pitch, live demo link + demo login, screenshots/GIF placeholders, feature list, tech stack, a simple architecture diagram (Mermaid), local setup steps, environment variables table, API overview (link to /api-docs), and what I learned.
- Write 2 resume bullet points and a short LinkedIn post about the project in a separate file, RESUME_NOTES.md.

When done: tick the tasks, set Phase 7 to done, add the final Change Log entry, and give me a checklist of anything I still need to do by hand (screenshots, demo video, account setup).
```
