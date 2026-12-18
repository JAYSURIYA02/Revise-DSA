# ReviseDSA

A minimal, beginner-friendly full-stack DSA problem tracker and spaced-revision scheduler. Track LeetCode problems you solve, attach personal notes, and automatically schedule your next revision date based on confidence.

## Revision Schedule Rules

| Confidence | Next Revision |
| ---------- | ------------- |
| **Low**    | +1 day        |
| **Medium** | +3 days       |
| **High**   | +7 days       |

## Tech Stack

- **Frontend:** React.js (Vite), Redux Toolkit, HTML, CSS
- **Backend:** Node.js, Express.js, validation & error-handling middleware
- **Database:** MySQL (`mysql2` with parameterized queries)

## Features

- Add, edit, and delete DSA problems (name, LeetCode URL, topic, difficulty, confidence, notes)
- Automatic `next_revision_date` calculation based on confidence level
- Clean dark-themed dashboard with **Total problems**, **Pending revisions**, and **High-confidence problems** cards
- Highlighted rows for problems **due today** or **overdue**
- One-click **Revised** button to log today's revision and reschedule automatically
- Inline confidence selector to update confidence and reschedule immediately
- Quick view filters (All Problems / Due Revisions / High-Confidence) and search by name or topic

## Project Structure

```text
ReviseDSA/
├── backend/
│   ├── config/db.js                   # MySQL connection pool + env loading
│   ├── controllers/problemController.js # CRUD logic with parameterized SQL
│   ├── middleware/
│   │   ├── errorHandler.js            # 404 and centralized error handling
│   │   └── validateProblem.js         # Request validation middleware
│   ├── routes/problemRoutes.js        # REST API routes
│   ├── utils/revisionDate.js          # Date calculation helper (1d / 3d / 7d)
│   ├── package.json
│   └── server.js                      # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── api/problemsApi.js         # Fetch wrapper for backend REST API
│   │   ├── app/store.js               # Redux Toolkit store
│   │   ├── components/                # Navbar, StatsCards, Table, Modals
│   │   ├── features/problems/problemsSlice.js # Async thunks & slice state
│   │   ├── utils/dateUtils.js         # Due/overdue date helpers
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js                 # Vite dev server + /api proxy
├── .env.example
├── .gitignore
├── schema.sql
└── README.md
```

## REST API Endpoints

| Method   | Endpoint                        | Description                                           |
| -------- | ------------------------------- | ----------------------------------------------------- |
| `GET`    | `/api/health`                   | Check API and MySQL connection status                 |
| `GET`    | `/api/problems`                 | List all problems (due/overdue first)                 |
| `GET`    | `/api/problems/:id`             | Fetch a single problem                                |
| `POST`   | `/api/problems`                 | Create a new problem and compute `next_revision_date` |
| `PUT`    | `/api/problems/:id`             | Update problem details (reschedules if confidence changes) |
| `PATCH`  | `/api/problems/:id/confidence`  | Update confidence and reschedule from today           |
| `PATCH`  | `/api/problems/:id/revise`      | Mark as revised today and schedule next revision      |
| `DELETE` | `/api/problems/:id`             | Delete a problem                                      |

## Local Setup on Windows

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later (v22 recommended for built-in `node --watch`)
- [MySQL Server 8.0+](https://dev.mysql.com/downloads/mysql/) (running locally as a Windows service)

### 1. Clone the repository

```powershell
git clone <your-repo-url>
cd ReviseDSA-selfproject
```

### 2. Set up the MySQL database

Make sure your MySQL service is running:

```powershell
Get-Service MySQL80
```

Run `schema.sql` using the MySQL CLI (enter your MySQL password when prompted):

```powershell
Get-Content schema.sql | mysql -u root -p
```

*(Alternatively, open `schema.sql` in MySQL Workbench and execute the script.)*

This creates the `revisedsa` database and the `problems` table.

### 3. Configure environment variables

Copy `.env.example` into `backend/.env`:

```powershell
Copy-Item .env.example backend\.env
```

Open `backend\.env` and set your MySQL password (and user/port if different):

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=revisedsa
```

> Note: Never commit `.env` files to Git. They are already ignored in `.gitignore`.

### 4. Install dependencies

Open a PowerShell terminal in the project root:

```powershell
cd backend
npm install

cd ..\frontend
npm install
```

### 5. Run the application

Start the **backend** in one PowerShell terminal:

```powershell
cd backend
npm run dev
```

You should see:

```text
ReviseDSA API running at http://localhost:5000
MySQL database connection established.
```

*(On Node versions older than 18.11, run `npm start` instead of `npm run dev`.)*

Start the **frontend** in a second PowerShell terminal:

```powershell
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. Vite automatically proxies `/api` requests to `http://localhost:5000`.

### 6. Build the frontend for production (optional check)

```powershell
cd frontend
npm run build
```

## Contributing

Keep PRs focused and simple — this project intentionally avoids heavy dependencies so anyone learning React, Redux Toolkit, Express, and MySQL can read and extend it easily.

## License

MIT
