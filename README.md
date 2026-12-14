# MasonVault

Full-stack web platform and API for MasonVault.

## Project Structure

- `web/` — Frontend npm workspaces monorepo (React + Vite + Tailwind CSS 3.4)
  - `web/shared-ui` — Shared UI component library (`Header`, `Footer`, `Button`, `Input`, `Modal`, `Table`) & Tailwind design tokens
  - `web/public-website` — Public-facing MasonVault website
  - `web/user-panel` — Member portal panel
  - `web/web-admin` — Administrative dashboard
- `backend/` — Node.js + Express + MongoDB (Mongoose) API server
  - `backend/src/controllers` — Route controllers (`AuthController`, `HealthController`)
  - `backend/src/models` — Mongoose schemas (`User`, `Product`, `Order`)
  - `backend/src/routes` — API route definitions
  - `backend/src/middleware` — Auth, validation, and error handling middleware
  - `backend/src/services` — Business logic & token services
  - `backend/postman` — Postman collection and environment for API testing

## Quick Start

### 1. Backend
```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI, PORT, JWT_SECRET in .env
npm install
npm run dev
```

### 2. Frontend (`web/`)
```bash
cd web
npm install
npm run dev:public
```
