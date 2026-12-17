# Nexora â€” Frontend

**Manage people. Empower teams.**

The Nexora frontend is the React-based administrative interface for the Nexora User Management System. It provides a responsive dashboard and user management experience, communicating with the Express backend through a centralized Axios API client.

For complete project documentation, backend setup, API reference, and Postman instructions, see the [root README](../README.md).

## Features

- **Authentication:** Administrator login and session management.
- **Protected routes:** Restricts dashboard and user management pages to authorized administrators.
- **Dashboard:** Displays administrative overview and user statistics.
- **User management:** View, search, filter, sort, paginate, and manage user records.
- **Responsive interface:** Dashboard layout and reusable UI components.
- **API integration:** Centralized Axios configuration with cookie-based credentials.
- **Testing:** Component and service tests using Vitest and React Testing Library.

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| Vite 8 | Development server and build tooling |
| Tailwind CSS 4 | Utility-first styling |
| React Router 7 | Client-side routing |
| Axios | HTTP requests to the backend |
| Lucide React | Interface icons |
| Vitest | Frontend test runner |
| React Testing Library | Component and interaction testing |
| ESLint | Code quality and linting |

## Project Structure

```text
client/
â”œâ”€â”€ public/
â”œâ”€â”€ src/
│   ├── App.css
│   ├── App.jsx                 # Application routes
│   ├── index.css
│   ├── main.jsx                # React entry point
â”‚   â”œâ”€â”€ assets/                 # Static frontend assets
â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ dashboard/          # Dashboard components
â”‚   â”‚   â”œâ”€â”€ users/              # User management components
â”‚   â”‚   â””â”€â”€ ProtectedRoute      # Route authorization
â”‚   â”œâ”€â”€ context/                # Authentication context and provider
â”‚   â”œâ”€â”€ hooks/                  # Reusable React hooks
â”‚   â”œâ”€â”€ layouts/                # Dashboard layout
â”‚   â”œâ”€â”€ pages/
â”‚   â”‚   â”œâ”€â”€ Dashboard.jsx
â”‚   â”‚   â”œâ”€â”€ Login.jsx
â”‚   â”‚   â”œâ”€â”€ Unauthorized.jsx
â”‚   â”‚   â””â”€â”€ Users.jsx
â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â”œâ”€â”€ api.js              # Centralized Axios client
â”‚   â”‚   â”œâ”€â”€ authService.js      # Authentication requests
â”‚   â”‚   â”œâ”€â”€ dashboardService.js # Dashboard data requests
â”‚   â”‚   â””â”€â”€ userService.js      # User management requests
â”‚   â”œâ”€â”€ test/                   # Test configuration and utilities
â”‚   â””â”€â”€ utils/                  # Shared utilities
â”œâ”€â”€ .env.example
â”œâ”€â”€ package.json
â””â”€â”€ README.md
```

## Prerequisites

- Node.js and npm
- The Nexora backend API running locally
- Git

## Installation and Setup

### 1. Navigate to the frontend

```powershell
cd client
```

### 2. Install dependencies

```powershell
npm install
```

On Windows PowerShell, you can use `npm.cmd` if script execution policies prevent running `npm`:

```powershell
npm.cmd install
```

### 3. Configure environment variables

Create a local `.env` file from the example:

```powershell
Copy-Item .env.example .env
```

The frontend environment configuration is:

```env
VITE_API_URL=http://localhost:5000/api
```

Update the URL if your backend API runs at a different address.

**Important:** Vite exposes variables prefixed with `VITE_` to browser code. Never store passwords, JWT secrets, database credentials, or other private server-side values in this file.

### 4. Start the backend

Before using the frontend, start the Nexora backend in a separate terminal.

Follow the backend installation and configuration instructions in the [root README](../README.md).

### 5. Start the frontend development server

```powershell
npm run dev
```

Or on Windows PowerShell:

```powershell
npm.cmd run dev
```

Vite displays the local development URL, normally:

```text
http://localhost:5173
```

## Running the Application

Open the frontend URL in your browser.

| Route | Description | Access |
|---|---|---|
| `/login` | Administrator login | Public |
| `/dashboard` | Administrative dashboard | Admin only |
| `/users` | User management | Admin only |
| `/unauthorized` | Access denied page | Public |
| `/` | Redirects to dashboard | Protected destination |

The application redirects unknown routes to the dashboard entry point.

An authenticated administrator can access the dashboard and user management features. Users without the required role are restricted by the protected route mechanism.

## Authentication and API Integration

The frontend communicates with the backend through a shared Axios instance in `src/services/api.js`.

The API client:

- Uses `VITE_API_URL` as its base URL.
- Defaults to `http://localhost:5000/api` when the variable is not configured.
- Sends credentials with `withCredentials: true`.
- Uses JSON as its default content type.

Authentication is managed through the context and provider in `src/context/`.

The backend manages authentication cookies. The frontend does not need to read or store the HTTP-only authentication cookie in JavaScript.

The service modules separate API operations by responsibility:

- `authService.js` â€” authentication.
- `dashboardService.js` â€” dashboard data.
- `userService.js` â€” user management.

For available endpoints, request methods, and authorization requirements, consult the [root API reference](../README.md#api-reference).

## Available Scripts

Run these commands from the `client/` directory.

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates an optimized production build |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs frontend tests once |
| `npm run test:watch` | Runs Vitest in watch mode |

On Windows PowerShell, use `npm.cmd` instead of `npm` if necessary.

### Production build

```powershell
npm run build
```

The optimized frontend files are generated in the `dist/` directory.

To preview the build locally:

```powershell
npm run preview
```

## Testing

The frontend uses Vitest and React Testing Library.

Run the complete test suite:

```powershell
npm test
```

Run tests in watch mode:

```powershell
npm run test:watch
```

Run ESLint:

```powershell
npm run lint
```

Create a production build:

```powershell
npm run build
```

## Development Notes

- Keep API communication inside the service layer.
- Use the shared Axios instance rather than creating separate API clients.
- Preserve cookie-based authentication and `withCredentials: true`.
- Keep protected routes restricted to authorized roles.
- Add tests when introducing or modifying frontend functionality.
- Keep environment secrets out of frontend code and version control.

## Related Documentation

- [Main Project Documentation](../README.md)
- [Backend Documentation](../README.md#installation-and-setup)
- [API Reference](../README.md#api-reference)
- [Postman API Documentation](../docs/postman/README.md)

## Project

**Nexora â€” User Management System**

Developed as part of the SyntecxHub project.
