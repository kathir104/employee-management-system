# EmpSphere - Role-Based Employee Management System (MERN Stack)

EmpSphere is a production-grade, enterprise HR management portal built using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) and styled with native **Tailwind CSS v4**. It features secure JWT access tokens, role-based access control (RBAC), three custom dashboard panels, department-wise cascade updates, reports prints, dynamic aggregate charts, CSV exports, and photo uploads.

---

## 🛠️ Tech Stack & Dependencies

### Frontend Client (`frontend/`)
*   **Core**: React v19 (Vite scaffolding)
*   **Styling**: Tailwind CSS v4 (with `@tailwindcss/vite` integration)
*   **Routing**: React Router DOM v6
*   **State Management**: Context API (Auth session handling)
*   **Icons**: Lucide React
*   **Charts**: Chart.js & React-Chartjs-2
*   **Forms & Validation**: React Hook Form with Yup Schema Resolver
*   **HTTP Client**: Axios (automatic Bearer headers injector)
*   **Notifications**: React Toastify

### Backend Server (`server/`)
*   **Runtime**: Node.js & Express.js
*   **Database**: MongoDB with Mongoose ODM
*   **Authentication**: JWT (`jsonwebtoken`) & Hashed Passwords (`bcryptjs`)
*   **File Uploads**: Multer (stores avatars in local folder, serves static files)
*   **API Validation**: Express Validator
*   **Development Tools**: Nodemon, Dotenv, Cors

---

## 📁 Modular Folder Structure

```
d:\Management\
├── server/                 # MERN Backend
│   ├── config/             # Database connection setups
│   │   └── db.js
│   ├── controllers/        # Request action processors
│   │   ├── authController.js
│   │   ├── deptController.js
│   │   ├── employeeController.js
│   │   └── dashController.js
│   ├── middleware/         # Security guards & static maps
│   │   ├── authMiddleware.js   # JWT token verifier
│   │   ├── roleMiddleware.js   # RBAC permission checker
│   │   └── errorHandler.js     # Centralized exceptions handler
│   ├── models/             # Mongoose schemas
│   │   ├── User.js         # Credentials profile
│   │   ├── Employee.js     # Detail HR records
│   │   └── Department.js   # Company business divisions
│   ├── routes/             # REST endpoint setups
│   │   ├── authRoutes.js
│   │   ├── deptRoutes.js
│   │   ├── employeeRoutes.js
│   │   └── dashRoutes.js
│   ├── validations/        # Request body validators
│   │   ├── authValidation.js
│   │   ├── deptValidation.js
│   │   └── employeeValidation.js
│   ├── uploads/            # Multer profile avatars directory
│   ├── app.js              # Routing and CORS rules mapping
│   ├── server.js           # Server listen launcher
│   └── seed.js             # Multi-role database populator
└── frontend/               # React v19 Client
    ├── src/
    │   ├── components/     # Reusable UI controls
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
    │   ├── pages/          # View screens
    │   │   ├── Login/
    │   │   ├── admin/      # Admin panels
    │   │   │   ├── Dashboard.jsx
    │   │   │   ├── Employees.jsx
    │   │   │   ├── AddEmployee.jsx
    │   │   │   ├── EditEmployee.jsx
    │   │   │   ├── ViewEmployee.jsx
    │   │   │   ├── Departments.jsx
    │   │   │   └── Reports.jsx
    │   │   ├── manager/    # Manager panels
    │   │   │   └── Dashboard.jsx
    │   │   └── employee/   # Employee panels
    │   │       └── Dashboard.jsx
    │   ├── layouts/        # Shell layout wireframe
    │   │   └── DashboardLayout.jsx
    │   ├── routes/         # Guards and path routing
    │   │   └── RoleGuard.jsx
    │   ├── services/       # Axios API client
    │   │   └── api.js
    │   ├── context/        # Global states
    │   │   ├── AuthContext.jsx
    │   │   └── ThemeContext.jsx
    │   ├── constants/      # Shared lists
    │   │   └── index.js
    │   ├── utils/          # CSV handlers
    │   │   └── csvExport.js
    │   ├── App.jsx         # Routes binding entry
    │   └── index.css       # Tailwind imports
    ├── package.json
    └── vite.config.js
```

---

## 🔒 Security & Roles Matrix

| Action / Panel | Administrator (`Admin`) | Team Manager (`Manager`) | Staff Employee (`Employee`) |
| :--- | :---: | :---: | :---: |
| **System Dashboards** | Full Core Aggregates | Department team stats | Personal detail cards & teammates |
| **Employee Directories** | View / Add / Edit / Delete | View / Add / Edit *(own dept)* | Restricted |
| **Department Modules** | Full CRUD | View list in dropdowns | Restricted |
| **Analytics Reports** | Export CSV / Print PDF | Restricted | Restricted |
| **Personal Settings** | Settings under construction | Settings under construction | Edit address, emergency info & password |

---

## 🔗 REST API Endpoint Specifications

### 1. Authentication
*   `POST /api/auth/login` - Public sign-in. Validates credentials and returns signed JWT access token.
*   `POST /api/auth/logout` - Logs out user session.
*   `GET /api/auth/profile` - Protected session fetcher. Returns current user details.

### 2. Employees Directory
*   `GET /api/employees` - List employees with paginated searches and filters. Restricted to Admin and Manager. *(For Managers, filters roster to their department)*.
*   `GET /api/employees/:id` - Fetch single employee. Restricted to Admin and Manager.
*   `POST /api/employees` - Onboard employee profile and create credentials. Restricted to Admin and Manager.
*   `PUT /api/employees/:id` - Edit employee. Restricted to Admin and Manager.
*   `DELETE /api/employees/:id` - Delete employee profile and linked user credentials. Restricted to Admin.

### 3. Departments Module
*   `GET /api/departments` - List company divisions.
*   `POST /api/departments` - Create new department. Restricted to Admin.
*   `PUT /api/departments/:id` - Update department. Cascades updates to linked employees. Restricted to Admin.
*   `DELETE /api/departments/:id` - Delete department (verifies department contains 0 employees). Restricted to Admin.

### 4. Dashboards Analytics
*   `GET /api/dashboard/admin` - Admin stats, onboarding metrics, monthly join lists.
*   `GET /api/dashboard/manager` - Department-scoped team counts and hiring trendlines.
*   `GET /api/dashboard/employee` - Own details, teammate lists, and department metadata.

---

## 🚀 Setup & Installation Instructions

### Prerequisites
Make sure you have node (v18+) and **MongoDB** (local server running on `mongodb://localhost:27017` or Atlas URL) ready.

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
3. Create a `.env` file in the `server/` root:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ems
   JWT_SECRET=empsphere_jwt_secret_key_123
   ```
4. Run the multi-role database seeder:
   ```bash
   node seed.js
   ```
5. Start the backend dev server:
   ```bash
   npm run dev
   ```

---

### Step 2: Set up the Frontend React Client
1. Navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Install client dependencies (use legacy peer deps flag due to React 19 libraries):
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the Vite React client dev server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to: **`http://localhost:3000/`**

---

## 🔑 Demo Logins
To evaluate role-based permissions, use the following credentials:
*   **Admin**: `admin@empsphere.com` / password: `admin123`
*   **Manager**: `manager@empsphere.com` / password: `manager123`
*   **Employee**: `employee@empsphere.com` / password: `employee123`

---

## ⚙️ Deployment Guide

### Backend (`server/` deployed to Render)
1. Add a `start` script in `server/package.json`: `"start": "node server.js"`.
2. Push your repository to GitHub.
3. Link your repository in Render and create a **Web Service**.
4. Set env variables (`MONGODB_URI`, `JWT_SECRET`, `PORT`).

### Database (MongoDB Atlas)
1. Set up a free cluster in MongoDB Atlas.
2. In network security, allow IP access (or `0.0.0.0/0` for testing).
3. Copy connection string and paste it into the backend `.env` as `MONGODB_URI`.

### Frontend (`frontend/` deployed to Vercel)
1. Create a `vercel.json` rewrite file if deploying standalone, or set up static build output.
2. Import project into Vercel dashboard.
3. Configure the Vite base URL endpoint variables.
