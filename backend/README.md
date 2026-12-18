# EatHit backend

Node.js + Express + MongoDB (Mongoose). It runs the admin login and the product list shown in the
notebook on the website's `/products` page.

## First-time setup

1. Open `backend/.env` and set `MONGODB_URI` to your own MongoDB connection string.
2. Change `ADMIN_PASSWORD` and `JWT_SECRET`. **`.env` is committed to git on purpose, so do not push real secrets to a public repository.**
3. Install and create the admin:

```
cd backend
npm install
npm run create-admin     # creates (or resets) the admin from ADMIN_USERNAME / ADMIN_PASSWORD
npm run seed-products    # optional: loads the five original flavours into the database
npm run dev              # starts the API on http://localhost:4000
```

Then run the website (`npm run dev` in `frontend`) and log in at `http://localhost:3000/admin/login`.

## Notebook order

Each product is two notebook pages. Flavour 1 is pages 3-4, flavour 2 is pages 5-6, and so on. Adding a
product at a position moves that flavour and everything after it forward by two pages. Removing a product
takes only its two pages out of the notebook; the home page and other sections are not affected.

## API

| Route | Access | What it does |
| --- | --- | --- |
| `GET /api/products` | public | Products in notebook order |
| `POST /api/auth/login` | public | Returns an admin token |
| `GET /api/admin/stats` | admin | Dashboard numbers |
| `GET/POST /api/admin/products` | admin | List / add (multipart: `pouch`, `disc` images) |
| `PUT/DELETE /api/admin/products/:id` | admin | Edit or move / remove |

Uploaded images are saved in `backend/uploads` and served from `/uploads`.
