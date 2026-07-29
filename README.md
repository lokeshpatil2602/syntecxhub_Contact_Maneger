# Contact Manager — MERN Stack

A full-stack Contact Manager application built with MongoDB, Express, React, and Node.js.

---

## Features

- **Full CRUD** — Add, view, edit, delete contacts
- **Search** — Real-time search by name, phone, email, company
- **Sort & Filter** — Newest/Oldest/A–Z/Z–A, filter by favorites
- **Pagination** — 10 contacts per page
- **Favorites** — Toggle star/unstar with one click
- **Avatar Upload** — Upload profile picture per contact
- **CSV Import/Export** — Bulk import and export contacts
- **Tags** — Attach custom tags to contacts
- **Dark Mode** — Full light/dark theme toggle
- **Responsive** — Mobile-first, works on all screen sizes
- **Validation** — Frontend (React Hook Form) + Backend (express-validator)
- **Confirmation Modal** — Safe delete with confirmation dialog
- **Dashboard** — Stats cards + recently added contacts

---

## Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion     |
| Routing  | React Router DOM v6                             |
| State    | Context API + useReducer                        |
| Forms    | React Hook Form                                 |
| HTTP     | Axios                                           |
| Icons    | Lucide React                                    |
| Toasts   | React Hot Toast                                 |
| Backend  | Node.js, Express.js                             |
| Database | MongoDB Atlas + Mongoose                        |
| Security | Helmet, CORS, express-validator                 |
| Uploads  | Multer                                          |
| Logging  | Morgan                                          |
| Dev      | Nodemon                                         |

---

## Project Structure

```
contact-manager/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   └── contactController.js  # All CRUD handlers
│   ├── middleware/
│   │   ├── errorMiddleware.js    # Global error handler
│   │   ├── validateMiddleware.js # express-validator checker
│   │   └── uploadMiddleware.js   # Multer avatar/CSV config
│   ├── models/
│   │   └── contactModel.js       # Mongoose schema
│   ├── routes/
│   │   └── contactRoutes.js      # Express router
│   ├── utils/
│   │   ├── validators.js         # Validation chains
│   │   └── apiResponse.js        # Response helpers
│   ├── uploads/                  # Uploaded files (gitignored)
│   ├── app.js                    # Express app setup
│   ├── server.js                 # Entry point
│   ├── .env                      # Environment variables
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/           # Reusable UI components
    │   ├── context/              # React Context (Theme, Contact)
    │   ├── hooks/                # Custom hooks
    │   ├── layouts/              # Page layout wrappers
    │   ├── pages/                # Route-level page components
    │   ├── services/             # Axios API service layer
    │   ├── utils/                # Helper functions
    │   ├── App.jsx               # Routes
    │   ├── main.jsx              # Entry point
    │   └── index.css             # Tailwind base styles
    ├── vite.config.js
    ├── tailwind.config.js
    ├── .env
    └── package.json
```

---

## REST API

Base URL: `http://localhost:5000/api`

| Method | Endpoint                     | Description              |
|--------|------------------------------|--------------------------|
| GET    | `/contacts`                  | List contacts (paginated)|
| GET    | `/contacts/stats`            | Dashboard statistics     |
| GET    | `/contacts/search?q=term`    | Search contacts          |
| GET    | `/contacts/export`           | Export contacts as CSV   |
| POST   | `/contacts/import`           | Import contacts from CSV |
| GET    | `/contacts/:id`              | Get single contact       |
| POST   | `/contacts`                  | Create contact           |
| PUT    | `/contacts/:id`              | Update contact           |
| DELETE | `/contacts/:id`              | Delete contact           |
| PATCH  | `/contacts/:id/favorite`     | Toggle favorite          |

### Query Parameters (GET /contacts)

| Param      | Type    | Default      | Description                        |
|------------|---------|--------------|------------------------------------|
| page       | number  | 1            | Page number                        |
| limit      | number  | 10           | Items per page (max 100)           |
| sortBy     | string  | createdAt    | firstName, lastName, company       |
| sortOrder  | string  | desc         | asc or desc                        |
| favorite   | boolean | —            | Filter favorites only              |
| company    | string  | —            | Filter by company (regex)          |

---

## MongoDB Schema

```js
{
  firstName:  String (required, max 50),
  lastName:   String (max 50),
  phone:      String (required, unique, max 20),
  email:      String (optional, valid email, max 100),
  company:    String (max 100),
  jobTitle:   String (max 100),
  address:    String (max 200),
  city:       String (max 100),
  state:      String (max 100),
  country:    String (max 100),
  zipCode:    String (max 20),
  favorite:   Boolean (default false),
  notes:      String (max 1000),
  avatar:     String,
  tags:       [String],
  createdAt:  Date (auto),
  updatedAt:  Date (auto)
}
```

---

## Installation & Setup

### Prerequisites

- Node.js >= 18
- npm >= 8
- MongoDB Atlas account (free tier works)

### 1 — Clone / Download

```bash
# If using git
git clone <repo-url>
cd contact-manager
```

### 2 — MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Create a database user (username + password)
4. Whitelist your IP (Network Access → Add IP Address → Allow from anywhere `0.0.0.0/0` for dev)
5. Click **Connect → Drivers** and copy the connection string
6. Replace `<username>` and `<password>` in the string

### 3 — Backend

```bash
cd backend
npm install

# Edit .env and paste your MongoDB URI
# MONGODB_URI=mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/contact-manager
```

### 4 — Frontend

```bash
cd frontend
npm install
# .env is pre-configured for localhost:5000
```

---

## Running the App

Open **two terminals**:

**Terminal 1 — Backend**
```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

**Terminal 2 — Frontend**
```bash
cd frontend
npm run dev
# App opens on http://localhost:5173
```

---

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/contact-manager
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE=5242880
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Keyboard Shortcuts

| Shortcut  | Action            |
|-----------|-------------------|
| Ctrl+K    | Focus search bar  |

---

## CSV Import Format

The CSV import accepts headers (case-insensitive):

```
firstName, lastName, phone, email, company, jobTitle, address, city, state, country, zipCode, favorite, notes
```

Rows with missing `firstName` or `phone` are skipped. Duplicate phone numbers are also skipped with a reason reported back.
