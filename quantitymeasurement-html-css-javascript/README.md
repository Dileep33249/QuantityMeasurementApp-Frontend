# Quantity Measurement Frontend

This frontend is intentionally separate from the Spring Boot backend and lives in its own top-level folder:

- `D:\UC17\frontend`

## What It Does

- Registers a user and receives a JWT token
- Logs in an existing user
- Stores the JWT in browser `localStorage`
- Calls protected quantity APIs using the `Authorization: Bearer <token>` header
- Displays live JSON responses for operations, history, and counts

## Run It

Open this folder with a simple static server. Recommended options:

1. VS Code Live Server on port `5500`
2. Vite dev server on port `5173`
3. Any static server on port `3000`

These ports are already allowed in backend CORS configuration.

## Backend Requirement

Your Spring Boot backend should be running at:

- `http://localhost:8080`

If needed, change the backend base URL in the UI input field.

## Suggested First Test

1. Start backend
2. Open frontend in browser
3. Register with:
   - username: `mdileep`
   - password: `Password@123`
4. Click `Send Protected Request`
5. Confirm `convert` returns `12.0 INCHES` for `1 FEET`
