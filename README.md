🩸 Blood Donation

A free, open platform that helps people find blood donors quickly. Donors can register and list themselves, and people in need can post blood requests that anyone can see.

Live demo

Frontend: https://blood-donation-mdshawon63.vercel.app
Backend API: https://blood-donation-lwp2.onrender.com/api/

The backend runs on a free Render plan and sleeps after ~15 minutes of inactivity. The first request after a pause can take 30–60 seconds.

Features
Public donor list showing each donor's blood group and when they last donated
Free user registration and login (name, address, phone number, optional photo)
Blood request posts with contact number, address and optional photo
Token-based authentication: anyone can browse, only logged-in users can create or change data
Photo uploads stored on Cloudinary
Django admin panel for moderation
Tech Stack
Layer	Technology
Frontend	React, Vite, Tailwind CSS
Backend	Python, Django, Django REST Framework
Database	PostgreSQL (Neon)
Image storage	Cloudinary
Hosting	Vercel (frontend), Render (backend)
Architecture
Browser → Vercel (React) → Render (Django REST API) → Neon (PostgreSQL)
                                        └──────────→ Cloudinary (images)

The frontend and backend are deployed separately. The frontend calls the API through VITE_API_URL, and the backend allows the frontend's origin through FRONTEND_URL (CORS).

Project Structure
Blood-Donation/
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── build.sh              # Render build script
│   ├── core/                 # settings, urls, wsgi, storage
│   └── donors/  requests/  api/
└── frontend/
    ├── package.json
    ├── vercel.json           # SPA rewrite rule
    └── src/                  # pages, components, api.js
Run Locally
Backend
bash
cd backend
python -m venv venv
# Windows PowerShell:  .\venv\Scripts\Activate.ps1
# Mac/Linux:           source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver

With no DATABASE_URL set, the backend uses a local SQLite database. The API runs at http://127.0.0.1:8000/api/.

Frontend
bash
cd frontend
npm install
npm run dev

The app runs at http://localhost:5173 and talks to http://127.0.0.1:8000/api by default.

Environment Variables
Backend (Render)
Variable	Purpose
DATABASE_URL	Neon PostgreSQL connection string
SECRET_KEY	Django secret key
DEBUG	False in production
PYTHON_VERSION	Python version used by Render (e.g. 3.12.8)
CLOUDINARY_URL	Cloudinary credentials for image uploads
FRONTEND_URL	Frontend origin allowed by CORS

Optional: ALLOWED_HOSTS, CSRF_TRUSTED_ORIGINS. Render also provides RENDER_EXTERNAL_URL and RENDER_EXTERNAL_HOSTNAME, which the settings pick up automatically.

Frontend (Vercel)
Variable	Purpose
VITE_API_URL	Backend API base URL, including /api

Vite reads VITE_* variables at build time, so redeploy after changing them.

Deployment
Backend on Render
Setting	Value
Root Directory	backend
Build Command	bash build.sh
Start Command	gunicorn core.wsgi:application

build.sh installs dependencies, collects static files and runs migrations on every deploy.

Frontend on Vercel
Setting	Value
Root Directory	frontend
Framework Preset	Vite
Environment Variable	VITE_API_URL

Turn off Deployment Protection → Vercel Authentication so the public can open the site.

Database and images
Create a PostgreSQL project on Neon and copy the connection string into DATABASE_URL.
Create a Cloudinary account and copy its API environment variable into CLOUDINARY_URL.
Create an admin account by running python manage.py createsuperuser with DATABASE_URL set in your terminal.
Security Notes
Never commit .env files, connection strings or API secrets.
Keep DEBUG=False in production.
If a secret is exposed, rotate it immediately (Neon password, Cloudinary secret, Django SECRET_KEY).
Roadmap
Rate limiting and approval flow to reduce fake requests and prank calls
Hide donor phone numbers from logged-out visitors
Pagination for large donor lists
Search and filter by blood group and location
Author

Mohammad Shaon Shikder GitHub: @mdshawon63