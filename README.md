# eatscroll
Reels for restaurants. A MERN stack short-video food platform: restaurants post dish videos, diners scroll, like, save, review and **order** them. Built with React, Express, MongoDB, JWT auth &amp; ImageKit.

## Screenshots

| Feed | Ratings & reviews | Cart & checkout |
|:---:|:---:|:---:|
| <img src="docs/screenshots/03-feed.png" width="250" alt="Video feed with For You, Following and Trending tabs"> | <img src="docs/screenshots/04-reviews.png" width="250" alt="Ratings and reviews panel"> | <img src="docs/screenshots/05-cart.png" width="250" alt="Cart with quantities, delivery address and payment choice"> |

| Order tracking | Restaurants near me | Search |
|:---:|:---:|:---:|
| <img src="docs/screenshots/06-my-orders.png" width="250" alt="Order history with live status progress"> | <img src="docs/screenshots/07-near-me.png" width="250" alt="Nearby restaurants with distance"> | <img src="docs/screenshots/08-search.png" width="250" alt="Search with filters"> |

| Restaurant page | Partner: incoming orders | Admin panel |
|:---:|:---:|:---:|
| <img src="docs/screenshots/09-store.png" width="250" alt="Restaurant store page"> | <img src="docs/screenshots/11-partner-orders.png" width="250" alt="Partner orders with status buttons"> | <img src="docs/screenshots/12-admin.png" width="250" alt="Admin panel with stats"> |

| Landing | Login | Partner dashboard |
|:---:|:---:|:---:|
| <img src="docs/screenshots/01-landing.png" width="250" alt="Landing page"> | <img src="docs/screenshots/02-login.png" width="250" alt="Login page"> | <img src="docs/screenshots/10-dashboard.png" width="250" alt="Partner dashboard on mobile"> |

**Partner dashboard on desktop**

<img src="docs/screenshots/13-dashboard-desktop.png" width="800" alt="Partner dashboard with analytics chart on desktop">

## Features

**Diners**
- Full-screen video feed with autoplay, infinite scroll and **For You / Following / Trending** tabs
- Like (double-tap), save, comment, rate & review dishes, report videos
- Search with filters (category, veg, price) and **Restaurants near me** (geolocation + MongoDB `2dsphere`)
- Cart (one restaurant per order), checkout with **cash on delivery or Razorpay** (test mode), order history with live status
- Profile with photo, liked dishes, change password; **Google sign-in**, forgot password, email verification

**Restaurants (food partners)**
- Upload dish videos (ImageKit), edit / delete dishes, store photo, banner and map location
- Dashboard with analytics charts (views, likes, saves)
- Orders page: Pending → Preparing → Out for delivery → Delivered
- **Real-time notifications** (Socket.io) for new orders, likes and comments

**Admins**
- Approve new restaurants, remove or dismiss reported videos, ban / unban users

## Tech stack
- **Frontend:** React 19, Vite, React Router, Axios, plain CSS (light / dark theme), Recharts, Socket.io client
- **Backend:** Node.js, Express 5, MongoDB + Mongoose, JWT in httpOnly cookies, Multer + ImageKit, Socket.io, Razorpay, Nodemailer, google-auth-library

## Run it locally

```bash
# backend
cd backend
cp .env.example .env      # fill in MONGODB_URI, JWT_SECRET and the ImageKit keys
npm install
npm run seed              # optional: demo accounts + demo dishes
npm run dev               # http://localhost:3000

# frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

**Demo logins** (after `npm run seed`, password `demo1234` for all):

| Role | Email | Log in at |
|---|---|---|
| Diner | `demo.user@eatscroll.com` | User login |
| Restaurant | `demo.partner@eatscroll.com` | Food partner login |
| Admin | `demo.admin@eatscroll.com` | User login (opens `/admin`) |

To make any existing user an admin: `npm run make-admin -- someone@example.com` (in `backend`).

**Optional services** (the app works without them):
- **Razorpay** (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`): without them only cash on delivery is offered.
- **Email** (`SMTP_*`): without them emails go to a free Ethereal test inbox and a preview link is printed in the backend terminal.
- **Google sign-in** (`GOOGLE_CLIENT_ID` + `VITE_GOOGLE_CLIENT_ID`): without them the Google button is hidden.

See `backend/.env.example` and `frontend/.env.example` for every variable.

## Project progress
The upgrade plan and a full change log are in [PROJECT_PLAN.md](PROJECT_PLAN.md).
