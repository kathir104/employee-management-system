import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbFile = process.env.DATABASE_FILE || 'database.sqlite';
// Store database.sqlite in the backend root folder
const dbPath = path.resolve(__dirname, '../../', dbFile);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to the SQLite database:', err.message);
  } else {
    console.log(`Connected to the SQLite database at: ${dbPath}`);
    initializeDatabase();
  }
});

function initializeDatabase() {
  const schema = `
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fullName TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      mobile TEXT NOT NULL,
      department TEXT NOT NULL,
      designation TEXT NOT NULL,
      joiningDate TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('Active', 'Inactive')) DEFAULT 'Active',
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `;

  db.serialize(() => {
    db.run(schema, (err) => {
      if (err) {
        console.error('Error creating employees table:', err.message);
      } else {
        console.log('Employees table initialized successfully.');
      }
    });
  });
}

export default db;
