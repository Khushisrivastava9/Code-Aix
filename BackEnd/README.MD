# Capstone Project - BackEnd

## Overview
This is the backend for the CodeAix project. It provides authentication, user management, and the AI-powered code endpoints used by the frontend.

## Quick start
1. Copy `BackEnd/.env.example` to `BackEnd/.env` and fill required values.
2. Install dependencies:

```bash
cd BackEnd
npm install
```

3. Run (development):

```bash
npm run dev
```

4. Run (production):

```bash
npm start
```

Healthcheck: `GET /health`

## Required environment variables
Set these before starting the server (see `.env.example`):
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — secret used to sign JWTs
- `API_KEY` — provider API key used by AI endpoints
- `EMAIL` and `EMAIL_PASSWORD` — for transactional emails (verification/reset)
- `FRONTEND_URL` — frontend origin used for email links and CORS

The app now validates required env vars at startup and will fail fast if they are missing.

## Auth & security notes
- Authentication uses JWTs set as HTTP-only cookies (`accessToken` and `refreshToken`).
- The following endpoints are protected and require a valid login cookie: `/run`, `/convert`, `/debug`, `/qualityCheck`.
- There is an explicit logout endpoint: `POST /api/users/logout` which clears auth cookies.
- Auth-related endpoints are rate-limited to mitigate brute-force attacks (configurable in `src/routes/userRoutes.js`).

## API Endpoints (high level)
- `POST /api/users/register` — register (sends verification email)
- `POST /api/users/login` — login (sets HTTP-only cookies)
- `POST /api/users/logout` — logout (clears cookies)
- `POST /api/users/forgot-password` — send reset email
- `POST /api/users/reset-password` — reset password (token)
- `GET /api/users/verify-email` — verify email (token)
- Protected AI endpoints (require auth cookie): `/run`, `/convert`, `/debug`, `/qualityCheck`

## Deployment notes
- Do not put provider API keys in the frontend. Keep them on the backend.
- Configure `FRONTEND_URL` and the CORS allowed origins before deploying.
- Ensure your platform's HTTP settings preserve/forward cookies for cross-origin requests (for production set `NODE_ENV=production` and appropriate CORS `sameSite`/`secure` values).

## Contributing
Please open issues or pull requests. Follow standard git workflows.

## License
MIT