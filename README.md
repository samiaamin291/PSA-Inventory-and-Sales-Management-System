# PSA Inventory Management System

Inventory and sales management system built with the MERN stack.

## Project folders

- `web/` — React and Vite frontend.
- `backend/` — Express API and MongoDB models.

## Run locally

1. Install dependencies from the project folder:

   ```powershell
   npm install --prefix backend
   npm install --prefix web
   ```

2. Copy `backend/.env.example` to `backend/.env` and set a private `AUTH_SECRET`. Keep `.env` out of GitHub.
3. Make sure MongoDB is running locally, then start the API:

   ```powershell
   npm run dev:api
   ```

4. In another terminal, start the frontend:

   ```powershell
   npm run dev:web
   ```

The frontend opens at `http://localhost:5173` and sends `/api` requests to the local API at `http://localhost:5000`.

## Account access

Account creation is limited to addresses in `ALLOWED_SIGNUP_EMAILS`. If the list is empty, sign-up is disabled. Approved accounts share the same inventory workspace. `ADMIN_EMAILS` controls who can change workspace settings.

## GitHub and VS Code

Open this folder in VS Code. Use the Source Control panel to review, commit, and push changes to the configured GitHub repository.
