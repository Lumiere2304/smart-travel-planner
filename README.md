# Smart Travel Planner (Angular + Django)

This repository contains a full-stack student project:
- Angular frontend
- Django + DRF backend
- JWT authentication
- CRUD for trips
- Related entities: destinations, activities, expenses, notes
- API integration through HttpClient
- Routing, forms, click events, conditional rendering, loops, and error handling

## Project Structure

```text
travel_planner_fullstack/
  backend/
  frontend/
```

## 1) Backend Setup

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Backend:
- http://127.0.0.1:8000/

## 2) Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm start
```

Frontend:
- http://localhost:4200/

## 3) How frontend and backend are connected

The Angular frontend sends HTTP requests to:
- http://127.0.0.1:8000/api/...

This URL is stored in:
- frontend/src/environments/environment.ts

JWT access token is added automatically by:
- frontend/src/app/interceptors/auth.interceptor.ts

## 4) First login

This project currently has login but not public registration.
Create your first user through:
- python manage.py createsuperuser

Then log in through the Angular page.

## 5) API Endpoints

### Auth
- POST /api/login/
- POST /api/logout/
- GET /api/me/

### Trips
- GET /api/trips/
- POST /api/trips/
- GET /api/trips/<id>/
- PUT /api/trips/<id>/
- DELETE /api/trips/<id>/

### Destinations
- GET /api/trips/<trip_id>/destinations/
- POST /api/trips/<trip_id>/destinations/
- PUT /api/destinations/<id>/
- DELETE /api/destinations/<id>/

### Activities
- GET /api/destinations/<destination_id>/activities/
- POST /api/destinations/<destination_id>/activities/
- PUT /api/activities/<id>/
- DELETE /api/activities/<id>/

### Expenses
- GET /api/trips/<trip_id>/expenses/
- POST /api/trips/<trip_id>/expenses/
- PUT /api/expenses/<id>/
- DELETE /api/expenses/<id>/

### Notes
- GET /api/trips/<trip_id>/notes/
- POST /api/trips/<trip_id>/notes/
- DELETE /api/notes/<id>/

## 6) What to upload to GitHub

Upload the whole project except:
- backend/venv/
- backend/db.sqlite3
- frontend/node_modules/

Suggested `.gitignore`:

```gitignore
venv/
__pycache__/
*.pyc
db.sqlite3
node_modules/
dist/
.DS_Store
```

## 7) Suggested commit history

1. init backend project
2. add planner models and serializers
3. add authentication and trip api
4. add destination expense and note endpoints
5. init angular frontend
6. add auth service and interceptor
7. add trip list and detail pages
8. style frontend and update readme

## 8) How to explain the project during defense

### Backend
- Django stores trip data in SQLite.
- DRF exposes REST API endpoints.
- JWT login returns tokens.
- Protected routes use authenticated user.
- Created trips are connected to request.user.

### Frontend
- Angular pages call backend through services.
- Forms use [(ngModel)].
- Routing is used for login, trip list, and trip detail pages.
- @if and @for are used in templates.
- Interceptor adds JWT token automatically.

## 9) Important note

Your PDF says 3 students per group.
If your teacher already accepted 2 students, continue.
If not, clarify that administrative point separately.
