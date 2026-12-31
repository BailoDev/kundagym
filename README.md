# Gym Management System

A simple, fully functional gym administration system built with a separated **vanilla JavaScript frontend** and **Node.js/Express + MongoDB backend**. Designed for a small gym: manage members, membership plans, plan assignments and payments from a secure admin dashboard.

---

## Project Description

IronCore Gym Management System lets a gym admin:

- Log in securely (JWT + bcrypt-hashed passwords)
- See live dashboard statistics (total members, active members, expired memberships, total money collected)
- Register, view, search, edit and delete members
- Create membership plans (Monthly, 3-Month, Annual) and assign them to members
- Automatically track membership start/expiry dates with Active/Expired status
- Record and browse payment history

---

## Technologies Used

**Frontend**
- HTML5, CSS3 (custom, no frameworks), Vanilla JavaScript, ES6 modules, Fetch API

**Backend**
- Node.js, Express.js, Mongoose, MongoDB Atlas
- bcryptjs (password hashing), jsonwebtoken (JWT), dotenv, cors

---

## Features

### A. Admin Authentication
- Admin login with bcrypt-hashed passwords
- JWT token issued on login, stored in localStorage
- All data routes protected by authentication middleware
- Logout (clears token and redirects to login)

### B. Dashboard 
- Total members
- Active members
- Expired memberships
- Total payments collected
- Recent members list

### C. Member Management
- Register members (full name, phone, email, gender, address, auto registration date)
- View all members, search by name/email/phone
- Edit and delete members

### D. Membership Management
- Create/edit/delete membership plans (Monthly, Three-Month, Annual by default)
- Assign a plan to a member with start date; expiry calculated automatically
- Active/Expired statuses shown as badges; expired ones are marked automatically

### E. Payment Management
- Record payments (member, amount, date, method, notes)
- Full payment history table with delete

---

## Folder Structure

```
gym-management-system/
├── frontend/          # Open index.html or serve statically
│   ├── index.html     # Dashboard
│   ├── login.html
│   ├── members.html
│   ├── memberships.html
│   ├── payments.html
│   ├── css/style.css
│   ├── js/ (app.js, auth.js, members.js, memberships.js, payments.js)
│   └── assets/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/    # auth.middleware.js, errorHandler.js
│   ├── models/        # User, Member, Membership, MemberPlan, Payment
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── README.md
```

---

## Installation Instructions

1. **Prerequisites:** Node.js 18+ and a MongoDB Atlas account (free tier works).

2. **Set up MongoDB Atlas:**
   - Create a cluster, a database (e.g. `gymdb`) and a database user
   - Under Network Access, allow your IP (or 0.0.0.0/0 for development)

3. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

4. **Environment variable setup:**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env`:
   ```
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/gymdb?retryWrites=true&w=majority
   JWT_SECRET=your_long_random_secret
   JWT_EXPIRES_IN=1d
   PORT=5000
   ```

---

## How to Run the Backend

```bash
cd backend
npm start        # or: npm run dev (nodemon auto-restart)
```

Server runs on `http://localhost:5000`.

## How to Run the Frontend

The frontend is plain HTML/JS. Easiest option — the backend already serves it:

- Open `http://localhost:5000` in your browser

Or use any static server from the `frontend/` folder, e.g.:

```bash
npx serve frontend
# or
python3 -m http.server 5500 --directory frontend
```

> If you serve the frontend on a different port, that's fine — CORS is enabled on the backend.

### First-time setup (create the admin account)

The first admin account must be created once, via the API (registration is closed afterwards):

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@gym.com","password":"admin123"}'
```

Then log in at `login.html` with those credentials.

---

## API Endpoint Documentation

All data endpoints require header: `Authorization: Bearer <token>`

### Auth
| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Create the first admin (only works once) | `{ name, email, password }` |
| POST | `/api/auth/login` | Login, returns JWT | `{ email, password }` |
| GET | `/api/auth/me` | Current admin info | – |

### Members
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/members?search=` | All members, optional search |
| GET | `/api/members/:id` | One member |
| POST | `/api/members` | Create member |
| PUT | `/api/members/:id` | Update member |
| DELETE | `/api/members/:id` | Delete member |

### Memberships (plans + assignments)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/memberships` | All plans |
| POST | `/api/memberships` | Create plan `{ name, durationMonths, price }` |
| PUT | `/api/memberships/:id` | Update plan |
| DELETE | `/api/memberships/:id` | Delete plan |
| POST | `/api/memberships/assign` | Assign plan `{ memberId, planId, startDate }` |
| GET | `/api/memberships/assigned` | All assignments (auto-expires) |
| DELETE | `/api/memberships/assigned/:id` | Remove assignment |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/payments` | Payment history (with member info) |
| POST | `/api/payments` | Record payment `{ member, amount, paymentDate, paymentMethod, notes }` |
| DELETE | `/api/payments/:id` | Delete payment |

### Dashboard Stats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | `{ totalMembers, activeMembers, expiredMemberships, totalCollected }` |
