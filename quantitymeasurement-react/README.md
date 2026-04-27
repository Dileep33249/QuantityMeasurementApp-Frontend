# Frontend (`quantitymeasurement-react`)

This is the React + Vite frontend for the Quantity Measurement App.

## Requirements

- Node.js 18+ (recommended)
- npm 9+ (or compatible npm version)

## Setup

```bash
npm install
```

## Run (Dev)

```bash
npm run dev
```

The app will be served on the Vite dev server (usually `http://localhost:5173`).

## Backend

The frontend reads the backend URL from the `VITE_API_BASE_URL` environment variable.

Create a local `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8080
```

For local development, the backend should usually be running on:

```
http://localhost:8080
```

## API Details

Base URL (default):

```
http://localhost:8080
```

Auth:
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET  /oauth2/authorization/google`

Operations (public):
- `POST /api/v1/quantities/compare`
- `POST /api/v1/quantities/convert`
- `POST /api/v1/quantities/add`
- `POST /api/v1/quantities/subtract`
- `POST /api/v1/quantities/multiply`
- `POST /api/v1/quantities/divide`

History (requires login):
- `GET /api/v1/quantities/history/operation/{operation}`
- `GET /api/v1/quantities/history/type/{measurementType}`
- `GET /api/v1/quantities/history/errored`
- `GET /api/v1/quantities/count/{operation}`

## Deployment (Static Build)

Build the production assets:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The production output will be in:

```
dist/
```

You can deploy the `dist/` folder to any static host (Netlify, Vercel, GitHub Pages, S3 + CloudFront, etc.).

## Vercel + Railway setup

For Vercel:

1. Import the `quantitymeasurement-react` folder as the frontend project.
2. Set `VITE_API_BASE_URL` to your Railway gateway public URL.

Example:

```env
VITE_API_BASE_URL=https://your-gateway-domain.up.railway.app
```

For Railway backend:

1. Set `APP_CORS_ALLOWED_ORIGINS` to include your Vercel frontend URL.
2. Set `APP_FRONTEND_OAUTH_SUCCESS_URL` in `auth-service` to your Vercel frontend URL.

Example:

```env
APP_CORS_ALLOWED_ORIGINS=https://your-frontend.vercel.app,https://your-gateway-domain.up.railway.app
APP_FRONTEND_OAUTH_SUCCESS_URL=https://your-frontend.vercel.app
```

Google OAuth redirect URI:

```text
https://your-gateway-domain.up.railway.app/login/oauth2/code/google
```

## Features

- Public operations page (no login required)
- Login / Signup and Google OAuth
- History page (requires login)
- Compare / Convert / Add / Subtract / Multiply / Divide

## Notes

- If unit dropdowns look empty, select a measurement type first.
- If you see stale UI, restart the dev server and hard refresh the browser.
