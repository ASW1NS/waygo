# WAYGO — Frontend

React + Vite frontend for WAYGO, an AI-powered intelligent travel planning
system. This pass implements the User Login and User Registration pages.

## Stack

- React 19 + Vite
- JavaScript
- Bootstrap 5 and Bootstrap Icons
- React Router DOM
- Axios (configured, not called yet)
- Custom CSS (`src/styles/global.css`, `src/styles/auth.css`)

## Routes

| Route          | Screen                                        |
| -------------- | --------------------------------------------- |
| `/`            | Redirects to `/userlogin`                     |
| `/userlogin`   | Split-screen login page                       |
| `/userregister`| Split-screen registration page                |
| `*`            | Redirects to `/userlogin`                     |

## Setup

```powershell
cd D:\waygo\frontend
npm install
npm run dev
```

The dev server runs at http://localhost:5173/userlogin.

## Scripts

```powershell
npm run dev      # development server
npm run build    # production build to dist/
npm run preview  # preview the production build
npm run lint     # Oxlint
```

## Environment

Copy `.env.example` to `.env` and adjust if needed:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/
```

`src/api/client.js` creates the shared Axios instance from this variable. Neither
form calls it yet: validation runs locally and no credentials are sent, no
session is created, and no response is simulated.

## Status

- Login UI, validation, password toggle, loading state and responsive layout:
  complete.
- Registration UI, validation, password strength meter, password toggles,
  loading state and responsive layout: complete.
- Backend authentication, account creation and password reset: not connected
  yet.
