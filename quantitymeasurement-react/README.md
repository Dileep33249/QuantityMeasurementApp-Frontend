# Frontend (frontend2)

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

The frontend expects the Spring Boot backend to be running on:

```
http://localhost:8082
```

You can change this in `src/constants.js` by editing `BASE_URL`.

## API Details

Base URL (default):

```
http://localhost:8082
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

## Features

- Public operations page (no login required)
- Login / Signup and Google OAuth
- History page (requires login)
- Compare / Convert / Add / Subtract / Multiply / Divide

## Notes

- If unit dropdowns look empty, select a measurement type first.
- If you see stale UI, restart the dev server and hard refresh the browser.
