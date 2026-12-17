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
├── design/        screen mockups unpacked from Designs/ (read-only reference)
├── Designs/       original exported mockup bundles
├── client/        React app (Vite + Tailwind)
│   └── src/
│       ├── api/         axios instance (adds the JWT to every request)
│       ├── context/     AuthContext, CartContext, ToastContext
│       ├── components/  layout, product card, filters, admin building blocks, route guards
│       ├── pages/       Home, Shop, ProductDetail, Cart, Checkout, Login, NotFound
│       ├── pages/admin/ AdminProducts, ProductForm, AdminOrders
│       └── utils/       pricing rules, categories, formatting
├── server/        Express API
│   ├── config/        MongoDB connection
│   ├── models/        User, Product, Order
│   ├── controllers/   auth, products, orders
│   ├── routes/        URL → controller
│   ├── middleware/    protect (JWT), admin (role), error handler
│   ├── seed/          DummyJSON products + admin user
│   └── utils/         pricing.js (totals, coupon, shipping)
└── package.json   root scripts (runs client and server together)
```

## Pages

| Address | Page | Who |
|---|---|---|
| `/` | Home | Everyone |
| `/shop` | Shop with filters, search, sort and pages (filters are kept in the URL) | Everyone |
| `/product/:id` | Product detail | Everyone |
| `/cart` | Cart with coupon and free-shipping bar | Everyone (saved in the browser) |
| `/login` | Sign in / Create account | Everyone |
| `/checkout` | Simulated checkout and order confirmation | Signed-in users |
| `/admin/products` | Product list, stats, re-sync, delete | Admin |
| `/admin/products/new`, `/admin/products/:id/edit` | Add / edit product with live preview | Admin |
| `/admin/orders` | Orders, status updates, CSV export | Admin |
| anything else | 404 page | Everyone |

## Setup

Requires Node.js 20 or newer (developed on Node 24).

1. Install all dependencies:
   ```bash
   npm run install-all
   ```
2. Create `server/.env` from `server/.env.example` and fill in the values (see below).
   In MongoDB Atlas, also allow your IP under **Network Access**.
3. Load the products and the admin user: `npm run seed`
4. Start the client and the server together:
   ```bash
   npm run dev
   ```
   - React app: http://localhost:5173
   - API: http://localhost:5000/api/health

## Deploying to Vercel

`vercel.json` deploys `client/` (Vite) and `server/` (Express) as one project: `/api/...` goes to the server, everything else to the React app.

1. In Vercel → Project → **Settings → Environment Variables**, add `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `CLIENT_URL` (your Vercel address, e.g. `https://your-app.vercel.app`). Redeploy after changing them.
2. In MongoDB Atlas → **Network Access**, add `0.0.0.0/0` ("Allow access from anywhere"). Vercel's servers have no fixed IP address, so a single home IP is not enough.
3. Seed the database once from your computer with `npm run seed` (Vercel uses the same Atlas database).
4. Check `https://your-app.vercel.app/api/health`: it should say `"database": "connected"`.

On Vercel the server can start fresh for a request, so every API request waits for the MongoDB connection first (`server/config/db.js`). If the database can't be reached, the API answers `503 Database not reachable` and the Vercel logs show the reason (`MongoDB connection failed: ...`).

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

```bash
npm run seed
```

This does two things (see `server/seed/`):

1. **Products:** downloads the `mens-shirts`, `mens-shoes`, `tops`, `womens-dresses`, `womens-shoes` and `womens-bags` categories from DummyJSON (30 products) and saves them in MongoDB. It matches products by their DummyJSON id (`sourceId`), so running it again updates them instead of creating duplicates. On an update it refreshes only the DummyJSON data (title, description, prices, images, category); stock, SKU, sizes, colours, collection, Featured and Visible keep the values they already have.
2. **Admin:** creates the admin user from `ADMIN_EMAIL` and `ADMIN_PASSWORD`, if it does not exist yet.

The admin panel's **Re-sync from API** button (`POST /api/products/sync`) runs the same product import.

## Admin login

Sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `server/.env` (after `npm run seed`). New accounts created through Register are always customers.

## API endpoints

All endpoints are under `/api` and return JSON. Errors always look like `{ "message": "..." }`:
400 = invalid data, 401 = no or invalid token, 403 = not an admin, 404 = not found.

Send the token from login/register as a header: `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | API and database status |
| POST | `/api/auth/register` | Public | Create a customer → `{ user, token }` |
| POST | `/api/auth/login` | Public | Sign in → `{ user, token }` (token valid 7 days) |
| GET | `/api/auth/me` | User | Current user |
| GET | `/api/products` | Public | List products → `{ products, page, pages, total }` |
| GET | `/api/products/filters` | Public | Shop filter options: category counts, sizes, colours, max price |
| GET | `/api/products/:id` | Public | One product |
| POST | `/api/products` | Admin | Create a product |
| PUT | `/api/products/:id` | Admin | Update a product |
| DELETE | `/api/products/:id` | Admin | Delete a product |
| POST | `/api/products/sync` | Admin | Re-import from DummyJSON → `{ created, updated, total }` |
| GET | `/api/products/stats` | Admin | `{ total, inStock, lowOrOut, lastSync }` |
| POST | `/api/orders` | User | Place an order |
| GET | `/api/orders/mine` | User | The signed-in user's orders |
| GET | `/api/orders` | Admin | All orders → `{ orders, page, pages, total }` |
| GET | `/api/orders/stats` | Admin | `{ totalOrders, revenue, toFulfil, customers }` |
| PUT | `/api/orders/:id/status` | Admin | Change an order's status (cancelling puts the stock back; a cancelled order can't be reopened) |

**`GET /api/products` query parameters:** `q` (search name or SKU), `category` (comma-separated, e.g. `mens-shoes,womens-shoes`), `collection` (`Men`/`Women`/`Unisex`), `size`, `color`, `maxPrice`, `sort` (`featured`, `newest`, `price-asc`, `price-desc`), `page`, `limit` (default 9), `featured=true`, `sale=true`. Admins can add `all=true` to include hidden products.

**`GET /api/orders` query parameters:** `status`, `q` (order number or customer name), `page`, `limit` (default 8; `limit=0` returns all).

### Business rules (`server/utils/pricing.js`)

- Item price = `salePrice` if it is lower than `price`, otherwise `price`. The server always uses the prices in the database, never prices sent by the browser.
- Coupon `WELCOME10` = 10% off the subtotal. Any other code → 400 "Invalid code".
- Standard shipping is free from a $50 subtotal, otherwise $5.99. Express is $9.99.
- Total = subtotal − discount + shipping, rounded to 2 decimals.
- Placing an order checks and reduces stock. Simulated payment → paid, status `processing`. Cash on delivery → unpaid, status `pending`.
- Cancelling an order (admin) puts its items back into stock. A cancelled order is final.

### Example requests (curl)

On Windows PowerShell type `curl.exe` instead of `curl`.

```bash
# Register a customer
curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d "{\"name\":\"Ali Raza\",\"email\":\"ali@example.com\",\"password\":\"secret123\"}"

# Sign in (copy the token from the response)
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"ali@example.com\",\"password\":\"secret123\"}"

# Shoes, cheapest first
curl "http://localhost:5000/api/products?category=mens-shoes,womens-shoes&sort=price-asc"

# No token → 401
curl -X POST http://localhost:5000/api/products

# Customer token on an admin route → 403
curl http://localhost:5000/api/products/stats -H "Authorization: Bearer <customer token>"

# Place an order
curl -X POST http://localhost:5000/api/orders -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d "{\"items\":[{\"product\":\"<product id>\",\"size\":\"M\",\"color\":\"Black\",\"qty\":1}],\"shippingAddress\":{\"firstName\":\"Ali\",\"lastName\":\"Raza\",\"email\":\"ali@example.com\",\"street\":\"House 1, Street 2\",\"city\":\"Islamabad\",\"postalCode\":\"44000\",\"country\":\"Pakistan\",\"phone\":\"03001234567\"},\"shippingMethod\":\"standard\",\"paymentMethod\":\"simulated\",\"couponCode\":\"WELCOME10\"}"
```

## How to demo (viva script)

Before the viva: run `npm run dev`, open http://localhost:5173 in one browser window (customer) and a private window (admin). About 10 minutes.

1. **Browse.** Home page: hero, categories, Best sellers (products with `isFeatured`). Click **SHOP**.
   _Say:_ the products come from MongoDB through `GET /api/products`; they were imported from DummyJSON by `npm run seed`.
2. **Filter.** Tick a category, pick a size and a colour, move the price slider, change the sort. Point at the address bar: the filters are in the URL, so **Back** works and the link can be shared.
3. **Product.** Open a product, change colour and size, set quantity 2, **ADD TO CART**. A toast confirms it; the cart badge updates.
4. **Cart and coupon.** Open the cart. Show the free-shipping bar. Type a wrong code (`FREE50` → "Invalid code"), then `WELCOME10` (10% off).
   _Say:_ the same rules are in `client/src/utils/pricing.js` (display) and `server/utils/pricing.js` (the real total).
5. **Checkout needs an account.** Click **PROCEED TO CHECKOUT** → sent to **Sign in**. Create an account; you come straight back to checkout with name and email filled in.
   _Say:_ the password is hashed with bcrypt; the server returns a JWT that the browser sends with every request.
6. **Place the order.** Click **PLACE ORDER** with empty fields to show validation, fill in the address, choose Express, keep **Simulated payment**, place the order. Note the order number.
   _Say:_ the browser sends only product ids and quantities; the server loads the prices from the database, checks and reduces the stock and saves the order. No card details anywhere.
7. **Admin adds a product.** In the private window sign in as the admin → admin panel. Click **ADD PRODUCT**, fill in the form (for the image, copy any image URL from a product, e.g. `https://cdn.dummyjson.com/...`) and show the **Store preview** updating while typing. Add a sale price to show the SALE badge. **SAVE PRODUCT**.
8. **It appears in the shop.** Back in the customer window, refresh **SHOP** (sort **Newest**): the new product is there. Switch **Visible in store** off in the admin and refresh: it is gone (`isActive: false`).
9. **Admin updates the order status.** Admin → **Orders**: the order from step 6 is at the top, status **Processing**. Click **View**, change the status to **Shipped**, **UPDATE**. Show the status tabs, search and **Export CSV**.
10. **Security (optional).** Signed in as the customer, open `/admin/products` → sent back to the home page. With curl, call an admin endpoint without a token (401) and with a customer token (403) — see the examples above.

**Reset after a rehearsal:** delete test products in the admin panel. Seeded products that were deleted come back with **Re-sync from API** (or `npm run seed`).

## Differences from the design files

The screens follow the mockups in `design/`. These differences are on purpose or could not be avoided:

**Because of the real data**
- Product photos come from DummyJSON (shown on the beige card background) instead of the drawn clothing shapes.
- Categories are the real DummyJSON ones (Men's shirts, Men's shoes, Tops, Dresses, Women's shoes, Bags) instead of the mockup's T-shirts, Hoodies, Trousers… This affects the shop filter, the admin dropdowns and the card labels.
- Shoes use sizes 39–44 and bags "One size", next to XS–XXL for clothes.
- The price slider goes up to the most expensive product (about $520) instead of $90.
- The "NEW" badge only shows on products the admin created in the last 30 days, so seeded products have none.

**Small additions with no mockup** (styled with the same colours and fonts)
- Account menu with **Sign out** in the navbar; toast messages; loading skeletons and spinners; 404 page; the admin order **View** panel; the "add colour" panel in the product form.
- Admin orders have an extra **Processing** tab (simulated payments start as Processing). Hidden products get a grey **Hidden** chip.

**Changed behaviour**
- The home hero fills the first screen (requested).
- The order confirmation has **BACK TO HOME** instead of **BACK TO FORM** (the cart is empty after ordering).
- The product form's upload box adds the image URL typed above it (no file uploads in this demo).
- In the admin sidebar, **Products** (not **Add product**) is highlighted while editing a product.
- "Forgot password?" shows a short note; the newsletter, wishlist hearts, "Size guide" and "Send me offers" are visual only.
- Desktop only: there is no mobile design, the pages just don't break badly on smaller screens.
