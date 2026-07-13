# EmpSphere - MERN Employee Management System

EmpSphere is a production-grade, enterprise-ready Employee Management System built using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) and styled with the native compiler-based **Tailwind CSS v4**. It features interactive dashboards, dynamic charts, CSV lists exporting, profile photo uploads, pagination sorting, and forms validated by React Hook Form & Yup.

---

## 🛠️ Tech Stack & Dependencies

### Frontend (`frontend/`)
*   **Core**: React v19 (Vite scaffolding)
*   **Styling**: Tailwind CSS v4 (with `@tailwindcss/vite` integration)
*   **Routing**: React Router DOM v6
*   **Icons**: Lucide React
*   **Charts**: Chart.js & React ChartJS 2
*   **Forms & Validation**: React Hook Form with Yup Schema Resolver
*   **HTTP Client**: Axios
*   **Notifications**: React Toastify

### Backend (`server/`)
*   **Runtime**: Node.js & Express.js
*   **Database**: MongoDB with Mongoose ODM
*   **File Uploads**: Multer (stores avatars in local folder, serves static files)
*   **API Validation**: Express Validator
*   **Development Tools**: Nodemon, Dotenv, Cors

---

## 📁 Folder Structure

This project follows a highly modular, scalable MVC structure designed for medium-to-large business applications.

```
d:\Management\
├── server/               # MERN Backend
│   ├── config/           # Database connections
│   │   └── db.js
│   ├── controllers/      # Route request controllers
│   │   ├── employeeController.js
│   │   └── dashboardController.js
│   ├── middleware/       # Exception handlers & file filters
│   │   └── errorHandler.js
│   ├── models/           # Mongoose schemas
│   │   └── Employee.js
│   ├── routes/           # REST Router paths
│   │   └── employeeRoutes.js
│   ├── validations/      # Express validator schemas
│   │   └── employeeValidation.js
│   ├── uploads/          # Profile pictures uploaded by Multer
│   ├── .env              # Server options
│   ├── app.js            # Express middleware mounts
│   ├── server.js         # Port listener start script
│   └── test_mongoose_api.js # Database integration check script
└── frontend/             # React + Tailwind v4 Client
    ├── src/
    │   ├── components/   # Atomic, reusable UI controls
    │   │   ├── Button/
    │   │   ├── Card/
    │   │   ├── Modal/
    │   │   ├── Navbar/
    │   │   ├── Sidebar/
    │   │   ├── DashboardCard/
    │   │   ├── EmployeeTable/
    │   │   ├── EmployeeForm/
    │   │   ├── SearchBar/
    │   │   ├── FilterBar/
    │   │   ├── Pagination/
    │   │   └── Loader/
    │   ├── pages/        # Route views
    │   │   ├── Dashboard/
    │   │   ├── Employees/
    │   │   ├── AddEmployee/
    │   │   ├── EditEmployee/
    │   │   └── ViewEmployee/
    │   ├── layouts/      # Dashboard skeleton
    │   │   └── DashboardLayout.jsx
    │   ├── services/     # Axios client configurations
    │   │   └── api.js
    │   ├── context/      # Theme contexts (Dark Mode toggles)
    │   │   └── ThemeContext.jsx
    │   ├── constants/    # Centralized department arrays
    │   │   └── index.js
    │   ├── utils/        # CSV exporters and data formats
    │   │   └── csvExport.js
    │   ├── App.jsx       # Routing configurations
    │   └── index.css     # Tailwind v4 import directives
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Setup & Installation Instructions

### Prerequisites
Make sure you have Node.js (v18+) and **MongoDB** (local community server or an active Atlas connection URL) ready.

---

### Step 1: Set up the Backend Server
1. Navigate to the `server` folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file inside `server/`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ems
   ```
4. (Optional) Run the database integration test script to verify Mongo queries:
   ```bash
   node test_mongoose_api.js
   ```
5. Start the backend server in development mode:
   ```bash
   npm run dev
   ```
   *The backend will be running at [http://localhost:5000](http://localhost:5000).*

---

### Step 2: Set up the Frontend Client
1. Open a new terminal window and navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Install packages (using legacy peer deps to resolve React 19 peer configs):
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the Vite React client:
   ```bash
   npm run dev
   ```
   *The React app will be compiled and launched at [http://localhost:3000/](http://localhost:3000/). All network calls matching `/api/*` will automatically proxy to the backend server running on port `5000`.*

---

## 📝 API Documentation

All routes are mounted relative to the base URL: `/api/employees`.

| Method | Endpoint | Form/Request Payload | Success | Description |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/dashboard` | *None* | `200 OK` | Fetch statistics, trends, and recent lists |
| **GET** | `/` | Query params: `search`, `department`, `status`, `page`, `sortBy` | `200 OK` | Fetch paginated, sorted, and filtered lists |
| **GET** | `/:id` | *None* | `200 OK` | Fetch single employee profile detail |
| **POST** | `/` | Form Data (JSON payload + optional `avatar` file) | `201 Created` | Create new employee profile |
| **PUT** | `/:id` | Form Data (JSON payload + optional `avatar` file) | `200 OK` | Update employee profile properties |
| **DELETE**| `/:id` | *None* | `200 OK` | Remove record from database |

---

## 💻 Portal Features Demo Accounts

For demo evaluations, the login page is stubbed with these administrator credentials:
*   **Email**: `admin@empsphere.com`
*   **Password**: `admin123`

---

## 🔄 App Integration Flows

### Validation System
1. **Frontend Validation (Yup)**: Prevents form submissions if inputs are empty or fail length/pattern checks. Inputs scroll to top to reveal errors.
2. **Backend Validation (Express Validator)**: Validates requests at route execution. Disallows operations if fields are formatted incorrectly.
3. **Database Constraints (Mongoose)**: Indexes schemas uniquely. Attempting to add an existing email throws a `409 Conflict` database exception caught by our centralized error handler.

### File Uploads (Avatar photos)
1. User selects a file in `EmployeeForm` → file is read in `FileReader` and rendered inside the preview box.
2. Submission packs inputs into a `FormData` object.
3. Express matches `upload.single('avatar')` via Multer, writes the file to the `./uploads` directory with a unique timestamp suffix, and injects `/uploads/filename` into the model's `avatar` property.

### Charts & Aggregations
1. Accessing the dashboard triggers aggregations inside `dashboardController.js`.
2. Total/Active/Inactive counts are fetched via `countDocuments`.
3. Department distributions and monthly onboarding trendlines are compiled using Mongo group pipeline aggregations (`$group`, `$year`, `$month`, `$sum`).
4. Values are plotted in the client using `Line` and `Pie` React-Chartjs wrappers.

---

## 🌐 Production Deployment Steps

### Backend (Render)
1. Push your code to GitHub.
2. Create a new Web Service on Render.
3. Link your GitHub repository.
4. Set Build Command: `cd server && npm install`
5. Set Start Command: `cd server && node server.js`
6. Add Environment Variables:
   *   `MONGODB_URI`: Set to your MongoDB Atlas connection string.
   *   `PORT`: `5000` (or dynamic).

### Frontend (Vercel)
1. Create a new project on Vercel and link your GitHub repository.
2. Choose **Vite** as framework preset.
3. Set Root Directory: `frontend`
4. Set Build Command: `npm run build`
5. Configure Vercel Routing Proxy: Create a `frontend/vercel.json` to proxy `/api` calls if you are mapping backend routing:
   ```json
   {
     "rewrites": [
       { "source": "/api/(.*)", "destination": "https://your-backend-render-url.onrender.com/api/$1" }
     ]
   }
   ```
