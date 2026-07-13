# EmpSphere - Employee Management System

EmpSphere is a modern, responsive, production-grade Employee Management System. It features a clean React dashboard, real-time statistics, search & filter functions, robust CRUD operations for employee records, and validation error handlers. 

---

## 🛠️ Tech Stack

*   **Frontend**: React.js, Vite, Vanilla CSS (using HSL variable tokens, custom grids, flexible cards, and responsive media queries)
*   **Backend**: Node.js, Express.js
*   **Database**: SQLite (self-contained, serverless database file: `database.sqlite`)
*   **APIs**: RESTful JSON APIs with semantic HTTP status codes
*   **Tools**: Nodemon, Dotenv, Cors

---

## 🌟 Key Features

*   **Executive Dashboard**: Displays real-time counts for **Total Employees**, **Active Employees**, and **Inactive Employees** with smooth card-scale animations.
*   **Structured Listing**: Elegant table view detailing Full Name, Email, Mobile, Department, Designation, Joining Date, and Status (represented by colored pill badges).
*   **Form Validations**: Complete client-side and server-side validation checks (invalid email patterns, mobile format checking, required inputs, and email uniqueness).
*   **Search**: Instant filtering of employees by full name query.
*   **Advanced Filtering**: Multi-condition filters for narrowing down results by department and active/inactive status.
*   **CRUD Operations**: Full support for adding, editing, and deleting employee records.
*   **Responsive Layout**: Fully fluid grid layout supporting side-by-side view on desktop, and collapsible single-column layout on mobile.

---

## 📁 Folder Structure

```
d:\Management\
├── backend/
│   ├── src/
│   │   ├── config/       # SQLite database connection & schema setup
│   │   │   └── db.js
│   │   ├── controllers/  # Request parsing, logic flow & validations
│   │   │   └── employeeController.js
│   │   ├── models/       # Database SQL query statements in Promises
│   │   │   └── employeeModel.js
│   │   ├── routes/       # Endpoint configurations
│   │   │   └── employeeRoutes.js
│   │   └── app.js        # Express middleware setup
│   ├── .env              # Backend configuration (PORT, DB name)
│   ├── database.sqlite   # Active SQLite database file
│   ├── package.json      # Backend dependencies
│   ├── server.js         # Entry point for HTTP server
│   └── test_api.js       # Integration test suite script
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/   # Reusable React components
    │   │   ├── StatCard.jsx          # Statistics grid cards
    │   │   ├── EmployeeTable.jsx     # Listings grid and actions
    │   │   ├── EmployeeFormModal.jsx # Add/Edit form layout and validation
    │   │   └── Toast.jsx             # Action notifications
    │   ├── css/          # Vanilla CSS files
    │   │   ├── theme.css             # Color tokens and default variables
    │   │   └── styles.css            # Component and layout structures
    │   ├── services/
    │   │   └── api.js                # API service wrappers using fetch
    │   ├── App.jsx       # Layout orchestrator & state manager
    │   ├── main.jsx      # DOM entry point
    │   └── index.css     # Entry styles
    ├── package.json      # React dependencies
    └── vite.config.js    # Vite configuration & proxy settings
```

---

## 🚀 Setup & Installation Instructions

Follow these steps to run both the frontend and backend servers on your local machine.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended, tested on Node v22.20.0).

---

### Step 1: Clone the repository (or navigate to workspace)
```bash
cd d:/Management
```

---

### Step 2: Set up the Backend Server
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Verify or edit the `.env` configuration file. The file should have:
   ```env
   PORT=5001
   DATABASE_FILE=database.sqlite
   ```
4. Start the backend server in development mode:
   ```bash
   npm run dev
   ```
   *The backend will be running at [http://localhost:5001](http://localhost:5001).*

---

### Step 3: Run the Integration Test Suite (Optional)
While the backend server is running in a terminal, open another terminal window under `backend` and run:
```bash
node test_api.js
```
This tests standard validations, duplicates, statistics, and CRUD endpoints to ensure database logic is healthy.

---

### Step 4: Set up the Frontend Application
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *Vite will compile files and open the client at [http://localhost:3000/](http://localhost:3000/). If port `3000` is already in use, it will automatically run on [http://localhost:3001/](http://localhost:3001/).*

---

## 📝 API Documentation

All routes are mounted under the base path `/api/employees`.

| Method | Endpoint | Request Body | Response Success | Description |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/stats` | *None* | `200 OK` | Fetch Total, Active, and Inactive statistics |
| **GET** | `/` | *Query params* (`search`, `department`, `status`) | `200 OK` | Fetch employees list based on filters |
| **GET** | `/:id` | *None* | `200 OK` | Fetch detailed single employee profile |
| **POST** | `/` | Employee JSON object (see Schema below) | `201 Created` | Add a new employee |
| **PUT** | `/:id` | Employee JSON object (see Schema below) | `200 OK` | Edit an existing employee |
| **DELETE**| `/:id` | *None* | `200 OK` | Delete employee record |

### Employee Schema Body
```json
{
  "fullName": "Jane Doe",
  "email": "jane.doe@company.com",
  "mobile": "+1234567890",
  "department": "Engineering",
  "designation": "Staff Engineer",
  "joiningDate": "2025-01-20",
  "status": "Active" // 'Active' or 'Inactive'
}
```

---

## 🔀 System Flows

### Development Flow
1. **Database Schema**: Modifying `src/config/db.js` alters table structures. The schema auto-initializes on server start.
2. **REST Endpoints**: Controlled in `src/controllers/employeeController.js` which verifies requirements and handles database exceptions before dispatching responses.
3. **Frontend Requests**: Handled by `src/services/api.js` using native asynchronous fetch calls.

### Application Flow
1. User requests page from browser → Loads main React application.
2. `App.jsx` launches concurrent HTTP requests fetching current lists and stats from the backend.
3. Main views render dashboard summary boxes.
4. Input search keyword or change filters → Page triggers immediate database-side filtering.
5. Create/Edit Employee → Modal shows up, client verifies requirements. On submit, details are POSTed/PUT to server. Database writes information, returning response, prompting Toast slider.

---

## 💡 Assumptions Made

1. **Self-Contained DB**: We assume SQLite is acceptable. It is configured to write to a local file, making it highly portable.
2. **Email Uniqueness**: Email addresses are unique across all records. Attempts to add or edit an email to match an existing employee will result in a `409 Conflict` server error.
3. **Pre-defined Departments**: To maintain data hygiene and ease filters, the Department field uses a pre-selected list (Engineering, Product, Design, Marketing, Sales, HR, Finance, Operations) rather than plain text.
