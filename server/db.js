const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'uptime.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to SQLite database.');
    db.run(`CREATE TABLE IF NOT EXISTS pings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp INTEGER,
      target TEXT,
      latency INTEGER,
      status TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS outages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      start_time INTEGER,
      end_time INTEGER,
      duration INTEGER
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS speed_tests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp INTEGER,
      download_mbps REAL,
      upload_mbps REAL,
      ping_ms INTEGER,
      isp TEXT
    )`);
  }
});

module.exports = db;
