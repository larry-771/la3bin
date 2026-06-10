<h1 align="center">
  <br>
  ⚽ La3bin — لاعبين
  <br>
</h1>

<h4 align="center">A premium football pitch booking platform built for Morocco.</h4>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Laravel-12-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" />
  <img src="https://img.shields.io/badge/TailwindCSS-3-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Redux-Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white" />
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#api-reference">API Reference</a> •
  <a href="#project-structure">Project Structure</a>
</p>

---

## ✨ Features

- 🏟️ **Browse Pitches** — Discover football terrains with details, pricing, and location
- 📅 **Book a Match** — Reserve a pitch for a specific date and time slot
- 👤 **User Accounts** — Register, log in, and manage your personal reservations
- 📋 **My Reservations** — View your full match history with date-based filtering
- 🛡️ **Admin Dashboard** — Full control over terrain management and pending reservation approvals
- 📊 **Analytics** — Visual performance chart showing bookings per terrain
- 🎨 **Premium UI** — Glassmorphism design, smooth animations, and responsive layout

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| [React 19](https://react.dev/) | UI framework |
| [Vite](https://vitejs.dev/) | Build tool & dev server |
| [Redux Toolkit](https://redux-toolkit.js.org/) | Global state management |
| [React Router v7](https://reactrouter.com/) | Client-side routing |
| [Tailwind CSS v3](https://tailwindcss.com/) | Utility-first styling |
| [Axios](https://axios-http.com/) | HTTP client |
| [Lucide React](https://lucide.dev/) | Icon library |

### Backend
| Technology | Purpose |
|---|---|
| [Laravel 12](https://laravel.com/) | PHP API framework |
| [Laravel Sanctum](https://laravel.com/docs/sanctum) | API token authentication |
| [MySQL / SQLite](https://www.sqlite.org/) | Database |

---

## 🚀 Getting Started

### Prerequisites
- Node.js `>= 18`
- PHP `>= 8.2`
- Composer
- MySQL or SQLite

---

### 1. Clone the repository

```bash
git clone https://github.com/larry-771/la3bin.git
cd la3bin
```

### 2. Backend Setup

```bash
cd backend

# Install PHP dependencies
composer install

# Copy environment file and configure it
cp .env.example .env

# Generate application key
php artisan key:generate

# Run database migrations
php artisan migrate

# Start the API server
php artisan serve
```

> ⚠️ Open `backend/.env` and set your database credentials (`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`).

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
# Create a .env file and set the API base URL:
# VITE_API_URL=http://localhost:8000/api

# Start the development server
npm run dev
```

The app will be available at **http://localhost:5173**

---

## 📡 API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/register` | Public | Register a new user |
| `POST` | `/api/login` | Public | Login and get token |
| `POST` | `/api/logout` | Auth | Invalidate token |
| `GET` | `/api/me` | Auth | Get current user info |

### Terrains (Pitches)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/terrains` | Public | List all pitches |
| `GET` | `/api/terrains/{id}` | Public | Get a single pitch |
| `POST` | `/api/terrains` | Admin | Add a new pitch |
| `PUT` | `/api/terrains/{id}` | Admin | Update a pitch |
| `DELETE` | `/api/terrains/{id}` | Admin | Delete a pitch |

### Reservations
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/reservations` | Auth | Get user's reservations |
| `POST` | `/api/reservations` | Auth | Create a reservation |
| `PUT` | `/api/reservations/{id}` | Auth/Admin | Update reservation status |

---

## 📁 Project Structure

```
la3bin/
├── backend/                  # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   │   ├── AuthController.php
│   │   │   ├── TerrainController.php
│   │   │   └── ReservationController.php
│   │   └── Models/
│   │       ├── User.php
│   │       ├── Terrain.php
│   │       └── Reservation.php
│   ├── database/migrations/
│   └── routes/api.php
│
└── frontend/                 # React App
    └── src/
        ├── components/
        │   ├── Layout.jsx
        │   └── ui/           # shadcn/ui components
        ├── pages/
        │   ├── Home.jsx
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── PitchDetails.jsx
        │   ├── MyReservations.jsx
        │   └── AdminDashboard.jsx
        ├── store/
        │   └── slices/       # Redux slices
        └── lib/
            └── api.js        # Axios client
```

---

## 🔐 Roles & Permissions

| Role | Permissions |
|------|-------------|
| **Guest** | Browse pitches |
| **User** | Browse pitches, book a pitch, view own reservations |
| **Admin** | All of the above + manage pitches, approve/reject reservations |

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

<p align="center">Made with ❤️ in Morocco 🇲🇦</p>
