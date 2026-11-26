# Waygo

Foundation module: Django 6.1 backend with a PostgreSQL 17 database and a
custom email-based user model.

## Requirements

| Tool       | Version  |
| ---------- | -------- |
| Python     | 3.14.5   |
| Node.js    | 24.22.0  |
| npm        | 10.2.5   |
| PostgreSQL | 17.12    |

## Backend layout

```
backend/
├─ .venv/                 virtual environment (not committed)
├─ .env                   local secrets (not committed)
├─ .env.example
├─ manage.py
├─ requirements.txt
├─ apps/
│  └─ accounts/           custom User model (UUID pk, email login)
└─ config/
   ├─ asgi.py  wsgi.py  urls.py
   └─ settings/
      ├─ base.py          shared, env-driven settings
      └─ dev.py           development overrides
```

## Setup

```powershell
cd D:\waygo\backend
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# 1. Put the postgres password in .env
#    POSTGRES_PASSWORD=...

# 2. Create tables (custom User model is already configured)
python manage.py makemigrations accounts
python manage.py migrate

# 3. Create the first admin account (prompts for email + password)
python manage.py createsuperuser

# 4. Run the dev server
python manage.py runserver
```

The admin site is available at http://127.0.0.1:8000/admin/.

## Notes

- `AUTH_USER_MODEL = "accounts.User"`; login identifier is `email`, primary
  keys are UUIDs.
- `DJANGO_SETTINGS_MODULE` defaults to `config.settings.dev` in `manage.py`,
  `wsgi.py` and `asgi.py`.
- Additional environment modules should live in `config/settings/` (for
  example `prod.py`) and override the values imported from `base.py`.
