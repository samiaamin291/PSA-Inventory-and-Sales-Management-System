# PSA inventery

A React and Vite workspace for inventory, warehouses, orders, shipments, finance, customers, suppliers, employees, tracking, reports, settings, and help.

## Run locally

1. Start MongoDB and configure `backend/.env`:

   ```dotenv
   MONGO_URI=mongodb://127.0.0.1:27017/sam_inventory
   PORT=5000
   AUTH_SECRET=use-a-long-random-secret-here
   ```

2. Start the API from `backend`:

   ```bash
   npm install
   npm run dev
   ```

3. Start the frontend from `web`:

   ```bash
   npm install
   npm run dev
   ```

Vite forwards `/api` requests to `http://localhost:5000` in development. Set `VITE_API_PROXY_TARGET` in `web/.env` to use another development API host. For a frontend deployed separately from the API, set `VITE_API_URL` to the API base ending in `/api`, such as `https://api.example.com/api`.

Accounts are stored in MongoDB with salted password hashes. Keep `AUTH_SECRET` private and unchanged while deployed sessions are active; it signs the seven-day login tokens.

## Verify the frontend

From `web`, run `npm run build` to create the production bundle and `npm run lint` to check the source.
