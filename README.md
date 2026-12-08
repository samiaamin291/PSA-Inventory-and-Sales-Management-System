# PSA Inventory Management System

Inventory and sales management system built with the MERN stack.

## Deployment layout

- `web/` is the Vite frontend and deploys to Vercel.
- `backend/` is the Express API and deploys to Render.
- MongoDB Atlas supplies the MongoDB connection used by the backend.

### Important account and data access note

All signed-in accounts share one workspace and can read, add, edit, and delete the same inventory, orders, employee, customer, supplier, finance, shipment, tracking, and settings records. The records do not have per-user ownership. Account creation is restricted by the backend to email addresses in `ALLOWED_SIGNUP_EMAILS`; an empty list blocks new accounts. Only add people who should share access to this workspace. `ADMIN_EMAILS` controls who can change workspace settings. CORS does not replace sign-in or data permissions.

### 1. Keep credentials private

The repository ignores `.env` files. Keep the real MongoDB connection string and authentication secret in the hosting providers' private environment-variable settings. Do not paste them into source code, this README, GitHub, or a public message. `backend/.env.example` contains placeholders only.

The backend reads these exact names:

| Variable | Where | Value |
| --- | --- | --- |
| `MONGO_URI` | Render | Atlas connection string for the existing database. Keep the same database name to preserve its data. |
| `ATLAS_MIGRATION_URI` | Local migration only | Atlas connection string entered in the ignored local `backend/.env`; never add this to Render or GitHub. |
| `AUTH_SECRET` | Render | A new, long, random secret used to sign login tokens. Changing it signs out current users. |
| `FRONTEND_URL` | Render | The Vercel website origin, such as `https://your-site.vercel.app` (no path). Multiple exact origins can be comma-separated. |
| `ALLOWED_SIGNUP_EMAILS` | Render | Comma-separated approved email addresses for account creation. Only add trusted users who should share the workspace. |
| `ADMIN_EMAILS` | Render | Comma-separated approved administrator emails. Administrators can change workspace settings. |
| `NODE_ENV` | Render | Set to `production`. |
| `PORT` | Render | Render supplies this automatically. |
| `VITE_API_URL` | Vercel | The Render API origin, such as `https://your-api.onrender.com` (no `/api` suffix). |

### 2. Set up MongoDB Atlas

The current local database is running and contains existing app records. To make a safe copy, create an Atlas cluster and a database user limited to this app's database. Keep the same database name as the local database. Add the Atlas-provided connection string to the ignored local `backend/.env` as `ATLAS_MIGRATION_URI`, then run `npm run migrate:atlas --prefix backend` from the repository root. The script copies documents and indexes, keeps document IDs, verifies matching records, never deletes from the local database, and stops instead of overwriting a different Atlas document with the same ID. Review its per-collection counts before using Atlas for the deployed app. The connection string stays in the ignored local file and is not printed by the script.

After the migration is checked, use the Atlas connection string as Render's `MONGO_URI`. Atlas must allow network connections from the backend host. Use the narrowest Atlas network access rule the chosen Render plan supports.

### 3. Deploy the API to Render

In Render, connect the GitHub repository and create a Blueprint from `render.yaml` (or create a Node web service manually). The service is configured for the `backend` folder, `npm ci`, `npm start`, and the `/healthz` health check. Add `MONGO_URI`, `AUTH_SECRET`, `FRONTEND_URL`, `ALLOWED_SIGNUP_EMAILS`, and `ADMIN_EMAILS` as private environment values before the service starts. `FRONTEND_URL` can be filled in after the Vercel site is created, followed by a redeploy.

Set `ALLOWED_SIGNUP_EMAILS` to a comma-separated list of trusted team members' email addresses. Sign-up is denied for all other addresses. Each approved account shares the same workspace data. Set `ADMIN_EMAILS` to the administrator email addresses; only they can change workspace settings.

The API root returns its status and module list. Application routes are under `/api`; all inventory modules require a sign-in token.

### 4. Deploy the frontend to Vercel

Import the same GitHub repository into Vercel and set the project root directory to `web`. Use the Vite framework preset, `npm run build`, and `dist` as the output directory. Add `VITE_API_URL` with the Render API origin, then deploy. `web/vercel.json` sends browser routes back to the app entry page so direct links work.

After Vercel provides the site's URL, set that exact origin as Render's `FRONTEND_URL` and redeploy the API. If you use a custom domain, add its exact origin too.

### 5. Check the deployment

- Open `https://your-api.onrender.com/healthz`; it should return `{"status":"success"}`.
- Open `https://your-api.onrender.com/`; it should return the API status and module list.
- Open the Vercel site and refresh a nested page; it should load the app.
- Create or sign in to an account, then check the dashboard and each module. The protected module endpoints are `/api/products`, `/api/warehouses`, `/api/orders`, `/api/shipments`, `/api/finance`, `/api/customers`, `/api/suppliers`, `/api/employees`, `/api/tracking`, `/api/reports`, and `/api/settings`.

GitHub, Vercel, Render, and Atlas account access and any account or billing steps must be completed by the account owner. Do not send passwords or secret values in chat.
