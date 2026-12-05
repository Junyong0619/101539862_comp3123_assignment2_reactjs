# Employee Management App - COMP3123 Assignment 2

Student ID: 101539862
Name: Junyong Choi

A full stack employee management application. The backend is the REST API from Assignment 1 (Node.js, Express, MongoDB) with a search endpoint and profile picture upload added. The frontend is a React single page application that uses the API. Each user sees and manages only the employees they created.

## Tech stack

| Part | Tools |
|---|---|
| Backend | Node.js 22, Express 5, Mongoose 9, JWT (`jsonwebtoken`), `bcrypt`, `express-validator`, Multer, Helmet, CORS, `express-rate-limit`, Winston + Morgan |
| Frontend | React 19, Vite, React Router 7, Axios |
| Database | MongoDB 7 |
| Containers | Docker Compose: `mongo`, `mongo-express`, `backend`, `frontend` (nginx) |

## Architecture

```
Browser (React app, http://localhost:3000)
        |  HTTP + JSON / multipart, header "Authorization: Bearer <JWT>"
        v
Express API (http://localhost:5000)  -->  uploads folder (profile pictures)
        |  Mongoose
        v
MongoDB (database comp3123_assignment2: users, employees)
```

- The React app is a set of static files served by nginx. It runs in the user's browser, and the browser calls the API directly with Axios. The API allows this origin through CORS.
- The API checks the JWT, validates the input, and reads or writes MongoDB through Mongoose. It is the only service that talks to the database.
- Each employee document holds the id of the user who created it. The API adds that id to every query, which is how one user's data is kept apart from another's.
- Uploaded pictures are saved on the API's disk (a Docker volume) and served by the API at `/uploads/<file>`. MongoDB stores only the path.

## Project structure

```
.
├── docker-compose.yml
├── .env.example                  variables used by Docker Compose
├── screenshots                   evidence screenshots
├── backend
│   ├── Dockerfile
│   ├── .env.example              variables for running the backend without Docker
│   ├── postman                   Postman collection and sample upload files
│   ├── logs/samples              sample log output
│   └── src
│       ├── server.js             starts the server after MongoDB connects
│       ├── app.js                middleware, routes, /health
│       ├── config/db.js
│       ├── models                User, Employee
│       ├── controllers           userController, employeeController
│       ├── routes                userRoutes, employeeRoutes
│       ├── middleware            auth (JWT), validate, upload (Multer), errorHandler
│       └── utils                 AppError, jwt, logger
└── frontend
    ├── Dockerfile                build with Node, serve with nginx
    ├── nginx.conf
    └── src
        ├── api/client.js         shared Axios instance and interceptors
        ├── context/AuthContext.jsx
        ├── components            Navbar, ProtectedRoute
        └── pages                 Login, Signup, EmployeeList, EmployeeForm, EmployeeDetail
```

## Run with Docker Compose

1. Clone the repository.

   ```
   git clone https://github.com/Junyong0619/101539862_comp3123_assignment2_reactjs.git
   cd 101539862_comp3123_assignment2_reactjs
   ```

2. Copy the example file and fill in the values (`cp` instead of `copy` on macOS or Linux).

   ```
   copy .env.example .env
   ```

   | Variable | Meaning |
   |---|---|
   | `JWT_SECRET` | Long random string used to sign tokens |
   | `JWT_EXPIRES_IN` | Token lifetime, for example `1h` |
   | `CORS_ORIGIN` | Origin of the React app, `http://localhost:3000` |
   | `VITE_API_BASE_URL` | Address of the API as seen from the browser, `http://localhost:5000` |
   | `ME_USERNAME`, `ME_PASSWORD` | Login for the mongo-express page |

3. Build and start everything.

   ```
   docker compose up --build
   ```

4. Open the services.

   | Service | Address |
   |---|---|
   | React app | http://localhost:3000 |
   | API | http://localhost:5000 |
   | Health check | http://localhost:5000/health |
   | mongo-express | http://localhost:8081 |

5. Run the API tests. Import `backend/postman/COMP3123_Assignment2.postman_collection.json` into Postman and run the folders from top to bottom (see [Postman](#postman)). The collection uses `http://localhost:5000`.

MongoDB has no published port. It can be reached only from the other containers, at `mongodb://mongo:27017/comp3123_assignment2`. Database files, uploaded pictures and log files are kept in named volumes (`mongo-data`, `uploads`, `logs`). The backend container has a health check on `/health`, and the frontend starts only after the backend is healthy.

To stop: `docker compose down`. To also delete the data: `docker compose down -v`.

## Run without Docker

MongoDB must be running first.

```
cd backend
copy .env.example .env
npm install
npm run dev
```

In `backend/.env`, set `JWT_SECRET`, and change `MONGODB_URI` to your own MongoDB, for example `mongodb://localhost:27017/comp3123_assignment2`. The value in the example file (`mongodb://mongo:27017/...`) works only inside Docker Compose.

| Variable (`backend/.env`) | Meaning |
|---|---|
| `PORT` | Port of the API, `5000` |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, for example `1h` |
| `CORS_ORIGIN` | Origin of the React app, `http://localhost:3000` |

| Variable (`frontend/.env`) | Meaning |
|---|---|
| `VITE_API_BASE_URL` | Address of the API, `http://localhost:5000` |

```
cd frontend
copy .env.example .env
npm install
npm run dev
```

The frontend runs on http://localhost:3000 and the backend on http://localhost:5000.

## Test accounts

A new database has no accounts, so there is nothing to log in with until one is created. Either way below takes less than a minute:

- Open http://localhost:3000/signup and create an account. The username is 3-30 letters, numbers or underscores, and the password needs at least 8 characters with a letter and a number.
- Or run folder `01 Users` of the Postman collection. It creates these two test users, which can then be used on the login page:

| User | Username | Email | Password |
|---|---|---|---|
| A | `alice` | `alice@example.com` | `Password123!` |
| B | `bob` | `bob@example.com` | `Password123!` |

These are test values only. Log in as both users to check that each one sees only their own employees.

## API

Base URL: `http://localhost:5000`. All `/api/v1/emp` routes need the header `Authorization: Bearer <token>`.

| Method | Path | Description | Success |
|---|---|---|---|
| GET | `/health` | Health check | 200 |
| POST | `/api/v1/user/signup` | Create an account | 201 |
| POST | `/api/v1/user/login` | Log in with username or email, returns `jwt_token` | 200 |
| GET | `/api/v1/emp/employees` | List my employees | 200 |
| GET | `/api/v1/emp/employees/search?department=&position=` | Search my employees by department, position or both | 200 |
| POST | `/api/v1/emp/employees` | Create an employee (`multipart/form-data`, optional `profile_picture`) | 201 |
| GET | `/api/v1/emp/employees/:eid` | Get one employee | 200 |
| PUT | `/api/v1/emp/employees/:eid` | Update an employee (`multipart/form-data`, optional `profile_picture`) | 200 |
| DELETE | `/api/v1/emp/employees?eid=` | Delete an employee | 204 |
| GET | `/uploads/<file>` | Uploaded picture | 200 |

Errors use one format: `{ "status": "error", "message": "...", "details": [{ "field", "message" }] }`. `details` is present only for validation errors. Status codes used: 400 (validation, bad id, bad file), 401 (missing, invalid or expired token, wrong login), 404 (not found or not owned), 409 (duplicate username or email), 429 (rate limit), 500.

### Search

- `department` and `position` are optional, but at least one is required (400 otherwise).
- Matching is partial and case-insensitive. Special regex characters in the input are escaped, so they are treated as normal text.
- The filter always includes the logged-in user, so a search never returns another user's employees.

### Profile picture upload

- Field name: `profile_picture`. Allowed types: JPEG, PNG, WebP. Maximum size: 2 MB.
- The file is saved in `backend/uploads` under a random UUID name. The original file name is not used.
- The employee document stores the path (`/uploads/<uuid>.png`), and the API returns that path.
- When a picture is replaced or the employee is deleted, the old file is removed. If the request fails validation, the uploaded file is removed.

## Authentication and ownership

1. Login returns a JWT signed with `JWT_SECRET`. The payload has the user id (`sub`) and the username, and the token expires after `JWT_EXPIRES_IN`.
2. The React app keeps the token in `localStorage`, and the Axios request interceptor adds it to every request.
3. The `protect` middleware checks the token and loads the user. Every employee query on the server has `user: req.user._id` in its filter. Another user's employee id returns 404 for read, update and delete.
4. A `user` field sent in a request body is ignored. The owner always comes from the token.

## Security

- Passwords are hashed with bcrypt (10 rounds) and are never returned by the API.
- Helmet sets security headers.
- CORS allows only the origin in `CORS_ORIGIN`.
- `/api/v1/user` is limited to 20 requests per 15 minutes per IP (429 after that).
- All input is validated with `express-validator`. Mongoose validation is a second check.
- Uploads are checked by MIME type and size, and stored under generated file names.
- Secrets are read from environment variables. `.env` files are not committed.
- The backend container runs as a non-root user. MongoDB is not exposed to the host, and mongo-express needs a login.

## Frontend

| Route | Page | Access |
|---|---|---|
| `/login` | Login | Public |
| `/signup` | Sign up | Public |
| `/employees` | Employee list with search | Logged in |
| `/employees/add` | Add employee | Logged in |
| `/employees/:id` | Employee details | Logged in |
| `/employees/:id/edit` | Edit employee | Logged in |
| any other path | 404 page | Public |

- **Shared Axios instance** (`src/api/client.js`): the base URL comes from `VITE_API_BASE_URL`. The request interceptor adds the Bearer token. The response interceptor clears the session and goes to `/login` when a protected request returns 401.
- **Components**: `Navbar` (links by login state, logout), `ProtectedRoute` (guard for the employee routes), and one page component per route. `EmployeeForm` is used for both add and edit.
- **State**: the session is global state in `AuthContext` (React Context), which keeps the token in state and in `localStorage`, so the session survives a page refresh. Everything else is local state in each page with `useState` and `useEffect` (form values, loading, errors, the employee list, the search inputs).
- **Protected routes**: `ProtectedRoute` redirects to `/login` when there is no token.
- **Forms**: controlled inputs, validation in the browser with the same rules as the backend, field errors from the backend (400), messages for 401, 409 and 429, and a disabled button while a request is running.
- **Employee list**: table with thumbnail, name, position, department and actions. Loading, empty and error states. Delete asks for confirmation.
- **Search**: the department and position inputs call the backend search API after a 400 ms debounce. Reset shows the full list again.
- **Profile picture**: the file type and size are checked in the browser, and a preview is shown before upload. Employees without a picture get a grey placeholder.
- **Details**: salary is shown as currency and the date of joining as a long date.

## Logging and health check

Winston writes every log line with a timestamp and level to the console, to `logs/app.log`, and errors also to `logs/error.log`. Morgan logs each HTTP request (method, path, status, time) through Winston. Signups, logins, failed logins, validation failures, and employee create, update and delete are logged. Passwords and tokens are never logged. Sample output is in `backend/logs/samples`. With Docker, `docker compose logs backend` shows the same lines, and the log files are in the `logs` volume (`/app/logs` in the backend container).

Health check: `GET http://localhost:5000/health` returns 200 and needs no token.

```json
{ "status": "ok", "uptime": 174.02, "timestamp": "2026-12-05T04:26:22.711Z" }
```

Docker Compose calls this URL every 15 seconds to decide whether the backend container is healthy.

## Postman

`backend/postman/COMP3123_Assignment2.postman_collection.json` - run the folders from top to bottom.

| Folder | What it covers |
|---|---|
| 00 Health | `/health` |
| 01 Users | Signup, duplicate, validation, login by username and by email, wrong password |
| 02 Employees - User A | Create, list, get, update |
| 03 Search - User A | Department, position, both, no match, regex characters, 400 and 401 cases, user B cannot see user A's result |
| 04 Profile picture upload - User A | Upload on create, returned path, open the file, replace on update, non-image rejected, no token |
| 05 Ownership - two users | User B cannot read, update or delete user A's employee, and the reverse |
| 06 Errors and security | Malformed JSON, missing and invalid token, bad id, validation, unknown route |
| 07 Rate limiting | Run 25 times in the Collection Runner: 401, then 429 |

The upload requests use the sample files in `backend/postman/files`. In Postman, set the working directory to `backend/postman`, or select the file by hand in the `profile_picture` row.

## Screenshots

Screenshots are in the `screenshots` folder. They were taken with the application running in Docker Compose, using two accounts created on the Sign up page (`Jun` as user A and `bob` as user B).

| Area | Files |
|---|---|
| Docker Compose and health check | `01`, `02` |
| Sign up, login, protected route | `03` - `06` |
| Employee CRUD and picture upload | `07` - `12`, `15` |
| Search | `13`, `14` |
| Logout | `16`, `17` |
| Ownership between two users | `18` - `23` |
| MongoDB | `24`, `25` |
| Logs and rate limiting | `26` - `28` |

## Limitations

- The JWT is kept in `localStorage`, which JavaScript on the page can read. A cross-site scripting bug could expose the token. An `httpOnly` cookie would be safer but needs CSRF protection, so `localStorage` was chosen for this assignment with a short token lifetime.
- There is no refresh token. After the token expires the user must log in again.
- Uploaded pictures are served from `/uploads` without a token. The file names are random UUIDs, so they cannot be guessed, but anyone who has the link can open the picture.
- Logging out removes the token in the browser only. The token stays valid on the server until it expires.
- The list has no pagination.
- The rate limiter keeps its counters in memory, so they reset when the backend restarts.
