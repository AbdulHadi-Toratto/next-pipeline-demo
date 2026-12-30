# Next.js Demo

A minimal single-page Next.js application with simple API routes for verifying Next.js in any environment.

## Scripts

- `npm run dev` — start development server
- `npm run build` — build for production
- `npm start` — start production server
- `npm run lint` — run ESLint

## Endpoints

- `GET /api/health` — returns server status, timestamp, uptime, Node version, and environment
- `GET /api/echo?message=hello` — echoes the `message` query parameter
- `POST /api/echo` — echoes the submitted JSON body
