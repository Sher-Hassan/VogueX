# VOGUEX

A demo clothing e-commerce website built with the **MERN stack** (MongoDB, Express.js, React, Node.js) for a university project at Bahria University, Islamabad. It is a demo, not a production store: checkout is simulated and no real payments are taken.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, React Router, Context API, Axios, Tailwind CSS, lucide-react |
| Backend | Node.js + Express.js (REST API) |
| Database | MongoDB Atlas + Mongoose |
| Security | bcryptjs (password hashing), jsonwebtoken (JWT auth with roles) |
| Data source | DummyJSON products API (seed data) |
| Tools | nodemon, dotenv, cors, concurrently, Postman, Git |

## Folder structure

```
VogueX/
├── design/     screen mockups unpacked from Designs/ (read-only reference)
├── Designs/    original exported mockup bundles
├── client/     React app (Vite + Tailwind)
├── server/     Express API (models, controllers, routes, middleware, seed)
└── package.json  root scripts (runs client and server together)
```

## Setup

Requires Node.js 20 or newer (developed on Node 24).

1. Install all dependencies:
   ```bash
   npm run install-all
   ```
2. Create `server/.env` from `server/.env.example` and fill in the values (see below).
3. Start the client and the server together:
   ```bash
   npm run dev
   ```
   - React app: http://localhost:5173
   - API: http://localhost:5000/api/health

## Environment variables (`server/.env`)

| Variable | Description |
|---|---|
| `PORT` | Port for the Express API (default `5000`) |
| `MONGO_URI` | MongoDB Atlas connection string, including the database name |
| `JWT_SECRET` | Long random string used to sign JWTs |
| `ADMIN_EMAIL` | Email of the seeded admin account |
| `ADMIN_PASSWORD` | Password of the seeded admin account |
| `CLIENT_URL` | React dev server URL allowed by CORS (`http://localhost:5173`) |

## Seeding

_To be added in Phase 2._

## Admin login

_To be added in Phase 2._

## API endpoints

_To be added in Phase 2._

## How to demo (viva script)

_To be added in Phase 6._
