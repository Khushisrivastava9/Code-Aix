# Capstone Project

## Deploying (recommended setup)

This project is easiest to deploy as:

- Frontend (Vite/React) on **Vercel**
- Backend (Express) on **Render** or **Railway**

### Backend deployment (Render/Railway)

- Root directory: `BackEnd/`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: copy keys from `BackEnd/.env.example` into the platform dashboard. Required keys include `MONGO_URI`, `JWT_SECRET`, `API_KEY`, `EMAIL`, and `EMAIL_PASSWORD`.
- Health check endpoint: `GET /health`

### Frontend deployment (Vercel)

- Root directory: `Frontend/Front-End/`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable:
    - `VITE_API_URL` = your deployed backend URL (example: `https://your-backend.onrender.com`)

Important: do **not** put any provider API keys in the frontend. Keep them only on the backend.

## Starting the Backend Server

To start the backend server, follow these steps:

1. Open your terminal or command prompt.
2. Navigate to the project directory where your `package.json` file is located.
3. Run the following command to start the server using `nodemon`:

    ```sh
    npm run server
    ```

    For production (deployment), use:

    ```sh
    npm start
    ```

    This command will execute the `server` script defined in your `package.json` file.

4. `nodemon` will start and monitor your files for any changes. If any changes are detected, it will automatically restart the server.
5. The server will start and listen on port `8080`. You should see the message:


    ```
    Server is running on the port : 8080
    ```

6. To manually restart the server at any time, enter `rs` in the terminal.


## Starting the Frontend Server

To start the frontend server, follow these steps:

1. Open your terminal or command prompt.
2. Navigate to the frontend project directory where your `package.json` file is located.
3. Run the following command to start the development server:

    ```sh
    npm run dev
    ```

    This command will execute the `dev` script defined in your `package.json` file.

4. The development server will start and you should see output similar to:

    ```
    VITE v4.5.5  ready in 174 ms

    ➜  Local:   http://localhost:5173/
    ➜  Network: use --host to expose
    ➜  press h to show help
    ```

5. Open your web browser and navigate to `http://localhost:5173/` to view the frontend application.

6. To stop the development server, press `Ctrl + C` in the terminal.

## Environment files

- Backend example: `BackEnd/.env.example`
- Frontend example: `Frontend/Front-End/.env.example`

Make sure to set the following minimum backend env vars before deploying:
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — JWT signing secret
- `API_KEY` — provider key used for AI endpoints
- `EMAIL` and `EMAIL_PASSWORD` — optional but required for email features
- `FRONTEND_URL` — frontend origin for email links/CORS

Do not commit real `.env` files to git. Rotate any API keys/tokens that were previously shared.
