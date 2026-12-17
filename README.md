# Nexora — User Management System

**Manage people. Empower teams.**

Nexora is a full-stack user management platform developed as part of the SyntecxHub User Management System project. It provides a secure RESTful API and an administrator dashboard for managing user accounts.

## Features

### User management
- Create, view, update, and delete user accounts.
- Search and filter users.
- Sort and paginate user records.
- View dashboard statistics and recent users.
- Manage account roles and statuses.

### Authentication and security
- User registration and JSON-based login.
- HTTP Basic authentication login endpoint.
- JWT authentication using HTTP-only cookies.
- Protected routes and administrator authorization.
- Password hashing.
- Input validation and centralized error handling.
- Helmet security headers, CORS configuration, and rate limiting.

### Dashboard
- Responsive React interface.
- Dashboard overview and user statistics.
- User management table and forms.
- Search, filtering, sorting, and pagination.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router |
| HTTP client | Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | JSON Web Tokens, HTTP-only cookies, HTTP Basic |
| Security | Helmet, CORS, express-rate-limit, bcryptjs |
| Testing | Vitest, React Testing Library, Node.js Test Runner, Supertest |
| API testing | Postman |

## Project Structure

```text
Syntecxhub_User-Management-System/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── test/
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── docs/
│   └── postman/
│       ├── Nexora_User_Management_API.postman_collection.json
│       ├── README.md
│       └── nexora-user-management-api-2026-12-17-16-53-30.collection-run-summary.yaml
│
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js and npm.
- MongoDB database (MongoDB Atlas or a local MongoDB instance).
- Git.
- Postman, and optionally Postman CLI for automated API collection runs.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/tahirou-hama/Syntecxhub_User-Management-System.git
cd Syntecxhub_User-Management-System
```

### 2. Configure the backend

From the project root:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Update `server/.env` with your configuration:

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=your_mongodb_connection_string

CLIENT_URL=http://localhost:5173

COOKIE_SECURE=false

JWT_SECRET=your_secure_secret_at_least_64_characters_long
JWT_EXPIRES_IN=1d
```

Generate a secure JWT secret using Node.js:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`.

**Important:** Never commit `.env` files, database credentials, JWT secrets, passwords, or authentication tokens.

### 3. Configure the frontend

Open another terminal in the project root:

```powershell
cd client
npm install
Copy-Item .env.example .env
```

The client environment configuration is:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Create an administrator account

The backend includes an interactive administrator recovery and creation script.

From the `server` directory, set a temporary recovery password and run:

```powershell
$env:ADMIN_RECOVERY_PASSWORD = Read-Host "Enter a new administrator password"
node src/scripts/recoverAdmin.js
```

Follow the prompts to create a new administrator or recover an existing administrator account.

The password must contain at least 12 characters. The script requires explicit confirmation before making changes.

Afterward, clear the temporary environment variable:

```powershell
Remove-Item Env:ADMIN_RECOVERY_PASSWORD
```

## Running the Application

Start the backend from the `server` directory:

```powershell
npm run dev
```

The backend runs at:

`http://localhost:5000`

Start the frontend from the `client` directory in a separate terminal:

```powershell
npm run dev
```

The Vite development server is available at:

`http://localhost:5173`

Make sure MongoDB is accessible and the backend environment variables are correctly configured.

## API Reference

Base URL:

`http://localhost:5000/api`

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API and database availability |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate using JSON credentials |
| POST | `/auth/basic-login` | Authenticate using HTTP Basic credentials |
| POST | `/auth/logout` | Log out |
| GET | `/auth/me` | Get the authenticated user's information |

### User Management

All user-management endpoints require an authenticated administrator.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users` | Retrieve users |
| POST | `/users` | Create a user |
| GET | `/users/:id` | Retrieve a user by ID |
| PUT | `/users/:id` | Update a user |
| DELETE | `/users/:id` | Delete a user |

The user listing endpoint supports search, filtering, sorting, and pagination.

## Testing

Run backend tests from the `server` directory:

```powershell
npm test
```

Run frontend tests from the `client` directory:

```powershell
npm test
```

Run frontend linting:

```powershell
npm run lint
```

Build the frontend for production:

```powershell
npm run build
```

## Postman API Testing

The Postman collection is available at:

`docs/postman/Nexora_User_Management_API.postman_collection.json`

It covers health checks, authentication, user CRUD operations, search, filtering, sorting, pagination, protected endpoints, and error handling.

To run the collection with Postman CLI from the project root:

```powershell
postman.cmd collection run ".\docs\postman\Nexora_User_Management_API.postman_collection.json" `
    --env-var "baseUrl=http://localhost:5000" `
    --env-var "adminEmail=YOUR_ADMIN_EMAIL" `
    --env-var "adminPassword=YOUR_ADMIN_PASSWORD" `
    --no-report-events
```

Replace the placeholders with your own administrator credentials. Do not commit real credentials.

### Recorded API test results

The documented Postman test run achieved:

- Requests executed: 21
- Assertions passed: 55
- Failures: 0

See `docs/postman/README.md` and the collection-run summary for additional details.

## Project Quality

The project includes automated backend and frontend tests, frontend linting, and a production build.

Previously verified automated test results:

- Backend: 81 tests passed.
- Frontend: 83 tests passed.
- Total: 164 tests passed.

## Security Notes

- Use a strong, randomly generated JWT secret.
- Keep database credentials and administrator passwords private.
- Use HTTPS and set `COOKIE_SECURE=true` in production.
- Configure `CLIENT_URL` to match the deployed frontend origin.
- Do not expose environment variables or authentication tokens in source control.

## Author

Developed as part of the **SyntecxHub User Management System** project.

**Project:** Nexora — User Management Platform

**Tagline:** Manage people. Empower teams.
