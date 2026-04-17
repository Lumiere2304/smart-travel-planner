# С чего начать, если ты новичок

Этот проект уже разделён на 2 части:

## 1. Backend
Папка:
- `backend/`

Это Django + DRF.
Он хранит данные, обрабатывает логин и отвечает на API-запросы.

### Самые важные файлы backend
- `planner/models.py` — здесь описаны таблицы/сущности проекта.
- `planner/serializers.py` — здесь данные превращаются в JSON.
- `planner/views.py` — здесь логика API.
- `planner/urls.py` — здесь маршруты API.
- `travel_planner_backend/settings.py` — настройки проекта.

## 2. Frontend
Папка:
- `frontend/`

Это Angular.
Он показывает страницы, формы, кнопки и отправляет запросы на backend.

### Самые важные файлы frontend
- `src/app/app.routes.ts` — маршруты страниц.
- `src/app/services/auth.service.ts` — логин/логаут.
- `src/app/services/trip.service.ts` — работа с поездками.
- `src/app/components/login.component.ts` — страница логина.
- `src/app/components/trip-list.component.ts` — список поездок.
- `src/app/components/trip-detail.component.ts` — детали поездки.

## Как объяснять преподавателю

### Что такое API
API — это способ общения frontend и backend.
Angular отправляет HTTP-запрос.
Django получает его, обрабатывает и возвращает JSON.

### Как работает логин
1. Пользователь вводит username/password.
2. Angular отправляет POST на `/api/login/`.
3. Django проверяет пользователя и отдаёт JWT токены.
4. Angular сохраняет токен в `localStorage`.
5. Interceptor автоматически отправляет токен с каждым следующим запросом.

### Как работает создание поездки
1. На странице Trips пользователь заполняет форму.
2. Angular отправляет POST `/api/trips/`.
3. Django создаёт Trip и связывает его с `request.user`.
4. Ответ приходит обратно на frontend.
5. Список обновляется.

## Что тебе надо сделать руками
1. Запустить backend.
2. Запустить frontend.
3. Создать суперпользователя.
4. Зайти через login page.
5. Создать поездку.
6. Показать преподавателю CRUD и связанные сущности.

## Что говорить на защите коротко
"Я сделал full-stack приложение для планирования поездок.
Frontend написан на Angular, backend на Django REST Framework.
Есть JWT авторизация, CRUD для Trip, и связанные сущности Destination, Activity, Expense и Note.
Frontend связан с backend через HttpClient services и interceptor."
