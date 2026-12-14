const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = process.env.SMARTLIGHT_DB_PATH
  ? path.resolve(process.env.SMARTLIGHT_DB_PATH)
  : path.join(__dirname, 'smartlight.db');

let resolveReady;
let rejectReady;
const ready = new Promise((resolve, reject) => {
  resolveReady = resolve;
  rejectReady = reject;
});

const db = new sqlite3.Database(DB_PATH, (openError) => {
  if (openError) {
    db.connectionError = openError;
    db.initializationError = openError;
    console.error('[SQLite] Connection error:', openError.message);
    rejectReady(openError);
    return;
  }

  console.log('[SQLite] Connected to database:', DB_PATH);
  db.exec(`
    CREATE TABLE IF NOT EXISTS faults (
      id TEXT PRIMARY KEY,
      pole_id INTEGER NOT NULL,
      pole_name TEXT NOT NULL,
      fault_type TEXT NOT NULL,
      description TEXT,
      severity TEXT DEFAULT 'CRITICAL',
      status TEXT DEFAULT 'ACTIVE',
      reported_at TEXT NOT NULL,
      resolved_at TEXT,
      resolution_notes TEXT,
      email_dispatched INTEGER DEFAULT 0,
      email_preview_url TEXT
    );

    CREATE TABLE IF NOT EXISTS alerts (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      pole_id INTEGER,
      is_read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hardware_readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ldr_value REAL NOT NULL,
      is_dark INTEGER NOT NULL,
      led_state TEXT NOT NULL CHECK (led_state IN ('ON', 'OFF')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hardware_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `, (schemaError) => {
    if (schemaError) {
      db.initializationError = schemaError;
      rejectReady(schemaError);
      return;
    }

    db.exec(`
      INSERT OR IGNORE INTO settings (key, value) VALUES
        ('maintenanceEmail', 'maintenance-team@smartlight-ai.gov'),
        ('emailAlertsEnabled', 'true'),
        ('autoCompensation', 'true'),
        ('luxThreshold', '50');
    `, (seedError) => {
      if (seedError) {
        db.initializationError = seedError;
        rejectReady(seedError);
      } else {
        resolveReady();
      }
    });
  });
});

db.connectionError = null;
db.initializationError = null;
db.ready = ready;
db.path = DB_PATH;

module.exports = db;
