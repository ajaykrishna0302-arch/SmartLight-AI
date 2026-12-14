require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const db = require('./db');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: '32kb' }));

// Nodemailer transporter setup (Ethereal test account or JSON fallback)
let transporterPromise = (async () => {
  try {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  } catch (e) {
    console.error('[Nodemailer] Transport configuration unavailable:', e.message);
    return null;
  }
})();

// Propositional Logic Evaluator (R1 -> R7)
function evaluatePoleLogic(props) {
  if (props.F) {
    return { brightness: 0, level: 'OFF', ruleId: 'R2', formula: 'F → OFF + Alert', reason: 'Lamp fault detected (Rule R2)', alertRequired: true };
  }
  if (props.E) {
    return { brightness: 100, level: 'HIGH', ruleId: 'R1', formula: 'E → HIGH', reason: 'Emergency override active (Rule R1)' };
  }
  if (!props.D) {
    return { brightness: 0, level: 'OFF', ruleId: 'R3', formula: '¬D → OFF', reason: 'Daylight conservation (Rule R3)' };
  }
  if (props.D && (props.M || props.R || props.NF)) {
    const triggers = [];
    if (props.M) triggers.push('Vehicle (M)');
    if (props.R) triggers.push('Rain/Fog (R)');
    if (props.NF) triggers.push('Neighbour Fault (NF)');
    return { brightness: 100, level: 'HIGH', ruleId: 'R4', formula: 'D ∧ (M ∨ R ∨ NF) → HIGH', reason: `Dark + ${triggers.join(', ')} (Rule R4)` };
  }
  if (props.D && props.N && !props.M) {
    return { brightness: 70, level: 'MEDIUM', ruleId: 'R5', formula: 'D ∧ N ∧ ¬M → MEDIUM', reason: 'Dark + Vehicle at neighbour (Rule R5)' };
  }
  if (props.D && props.P) {
    return { brightness: 70, level: 'MEDIUM', ruleId: 'R6', formula: 'D ∧ P → MEDIUM', reason: 'Dark + Peak hours (Rule R6)' };
  }
  if (props.D) {
    return { brightness: 30, level: 'DIM', ruleId: 'R7', formula: 'D → DIM', reason: 'Quiet night baseline (Rule R7)' };
  }
  return { brightness: 0, level: 'OFF', ruleId: 'R3', formula: '¬D → OFF', reason: 'Default OFF' };
}

// Health reports HTTP/API availability separately from SQLite readiness.
app.get('/api/health', (req, res) => {
  const apiOnline = Boolean(req.app === app && req.socket && !req.socket.destroyed);
  const initializationError = db.connectionError || db.initializationError;
  if (initializationError) {
    return res.status(503).json({
      status: 'DEGRADED',
      service: 'SmartLight AI Command Center API',
      api: { status: apiOnline ? 'ONLINE' : 'OFFLINE' },
      database: { status: 'OFFLINE', path: db.path, error: initializationError.message },
      activeFaults: null,
      timestamp: new Date().toISOString(),
    });
  }
  const requiredTables = ['faults', 'alerts', 'settings', 'hardware_readings', 'hardware_events'];
  db.all("SELECT name FROM sqlite_master WHERE type = 'table'", (schemaError, tableRows) => {
    const existingTables = new Set((tableRows || []).map((table) => table.name));
    const missingTables = requiredTables.filter((table) => !existingTables.has(table));
    db.get('PRAGMA quick_check', (integrityError, integrityRow) => {
      const integrityResult = integrityRow?.quick_check;
      db.get("SELECT COUNT(*) AS count FROM faults WHERE status = 'ACTIVE'", (queryError, row) => {
        const databaseError = schemaError?.message
          || integrityError?.message
          || queryError?.message
          || (missingTables.length ? `Missing required SQLite tables: ${missingTables.join(', ')}` : null)
          || (integrityResult !== 'ok' ? `SQLite integrity check failed: ${integrityResult || 'no result'}` : null);
        const databaseStatus = databaseError ? 'OFFLINE' : 'ONLINE';
        const apiStatus = apiOnline ? 'ONLINE' : 'OFFLINE';
        const healthy = apiOnline && !databaseError;
        res.status(healthy ? 200 : 503).json({
          status: healthy ? 'ONLINE' : 'DEGRADED',
          service: 'SmartLight AI Command Center API',
          api: { status: apiStatus },
          database: { status: databaseStatus, path: db.path, ...(databaseError ? { error: databaseError } : {}) },
          activeFaults: row?.count ?? null,
          timestamp: new Date().toISOString(),
        });
      });
    });
  });
});

// Evaluate logic
app.post('/api/logic/evaluate', (req, res) => {
  const { poles, globalEnv } = req.body;
  if (!Array.isArray(poles)) {
    return res.status(400).json({ error: 'poles array is required' });
  }
  const n = poles.length;
  const evaluated = poles.map((p, idx) => {
    const N = (idx > 0 && Boolean(poles[idx - 1].M)) || (idx < n - 1 && Boolean(poles[idx + 1].M));
    const NF = (idx > 0 && Boolean(poles[idx - 1].F)) || (idx < n - 1 && Boolean(poles[idx + 1].F));
    const props = {
      D: p.D !== undefined ? Boolean(p.D) : Boolean(globalEnv?.isDark),
      M: Boolean(p.M),
      R: p.R !== undefined ? Boolean(p.R) : Boolean(globalEnv?.isRaining),
      P: p.P !== undefined ? Boolean(p.P) : Boolean(globalEnv?.isPeakHours),
      E: p.E !== undefined ? Boolean(p.E) : Boolean(globalEnv?.isEmergency),
      F: Boolean(p.F),
      N,
      NF,
    };
    return {
      id: p.id || idx + 1,
      name: p.name || `Pole 0${idx + 1}`,
      propositions: props,
      decision: evaluatePoleLogic(props),
    };
  });
  res.json({ success: true, evaluated, timestamp: new Date().toISOString() });
});

// Get all faults
app.get('/api/faults', (req, res) => {
  db.all('SELECT * FROM faults ORDER BY reported_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const faults = rows.map(r => ({
      id: r.id,
      poleId: r.pole_id,
      poleName: r.pole_name,
      faultType: r.fault_type,
      description: r.description,
      severity: r.severity,
      status: r.status,
      reportedAt: r.reported_at,
      resolvedAt: r.resolved_at,
      resolutionNotes: r.resolution_notes,
      emailDispatched: Boolean(r.email_dispatched),
      emailPreviewUrl: r.email_preview_url,
    }));
    res.json({ success: true, faults });
  });
});

// Report a new fault
app.post('/api/faults', async (req, res) => {
  const { poleId, poleName, faultType, description, severity = 'CRITICAL' } = req.body;
  if (!Number.isInteger(Number(poleId)) || Number(poleId) < 1 || Number(poleId) > 5) return res.status(400).json({ error: 'poleId must be an integer from 1 to 5' });

  const id = `FLT-${Date.now().toString(36).toUpperCase()}`;
  const pName = poleName || `Pole 0${poleId}`;
  const fType = faultType || 'LED Driver / Luminaire Failure';
  const desc = description || `Rule R2 (F → OFF) triggered at ${pName}. Neighbouring poles elevated to HIGH (100%).`;
  const reportedAt = new Date().toISOString();

  let emailDispatched = 0;
  let emailPreviewUrl = null;

  try {
    const transporter = await transporterPromise;
    if (!transporter) throw new Error('SMTP is not configured');
    const info = await transporter.sendMail({
      from: '"SmartLight AI Command Center" <alerts@smartlight-ai.gov>',
      to: process.env.MAINTENANCE_EMAIL || 'maintenance-team@smartlight-ai.gov',
      subject: `🚨 [FAULT ALERT] ${pName} Offline — Neighbour Compensation Active`,
      text: `SMARTLIGHT AI AUTOMATED FAULT REPORT\nIncident ID: ${id}\nPole: ${pName}\nSeverity: ${severity}\nTimestamp: ${reportedAt}\nAction: Pole switched OFF (0%). Neighbours elevated to HIGH (100%).`,
    });
    emailDispatched = 1;
    if (nodemailer.getTestMessageUrl) {
      emailPreviewUrl = nodemailer.getTestMessageUrl(info) || null;
    }
  } catch (err) {
    console.error('[Nodemailer] Fallback:', err.message);
    emailDispatched = 0;
  }

  db.run(
    `INSERT INTO faults (id, pole_id, pole_name, fault_type, description, severity, status, reported_at, email_dispatched, email_preview_url)
     VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?)`,
    [id, Number(poleId), pName, fType, desc, severity, reportedAt, emailDispatched, emailPreviewUrl],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      // Also insert into alerts table
      const alertId = `ALT-${Date.now().toString(36).toUpperCase()}`;
      db.run(
        `INSERT INTO alerts (id, type, title, message, pole_id, is_read, created_at) VALUES (?, 'FAULT', ?, ?, ?, 0, ?)`,
        [alertId, `Lamp Fault at ${pName}`, desc, Number(poleId), reportedAt]
      );

      res.status(201).json({
        success: true,
        fault: {
          id,
          poleId: Number(poleId),
          poleName: pName,
          faultType: fType,
          description: desc,
          severity,
          status: 'ACTIVE',
          reportedAt,
          emailDispatched: Boolean(emailDispatched),
          emailPreviewUrl,
        },
      });
    }
  );
});

// Resolve fault
app.patch('/api/faults/:id/resolve', (req, res) => {
  const { id } = req.params;
  const resolvedAt = new Date().toISOString();
  const notes = req.body.notes || 'Lamp repaired and verified by maintenance team.';
  db.run(
    `UPDATE faults SET status = 'RESOLVED', resolved_at = ?, resolution_notes = ? WHERE id = ?`,
    [resolvedAt, notes, id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Fault not found' });
      res.json({ success: true, id, status: 'RESOLVED', resolvedAt });
    }
  );
});

// Clear all faults
app.delete('/api/faults', (req, res) => {
  db.run('DELETE FROM faults', (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'All fault records cleared' });
  });
});

// Alerts endpoints
app.get('/api/alerts', (req, res) => {
  db.all('SELECT * FROM alerts ORDER BY created_at DESC LIMIT 50', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, alerts: rows });
  });
});

app.patch('/api/alerts/:id/read', (req, res) => {
  db.run('UPDATE alerts SET is_read = 1 WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Settings endpoints
app.get('/api/settings', (req, res) => {
  db.all('SELECT * FROM settings', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const settings = {};
    rows.forEach(r => { settings[r.key] = r.value; });
    res.json({ success: true, settings });
  });
});

app.put('/api/settings', (req, res) => {
  const entries = Object.entries(req.body || {});
  const allowed = new Set(['maintenanceEmail', 'emailAlertsEnabled', 'autoCompensation', 'luxThreshold']);
  if (entries.some(([key, value]) => !allowed.has(key) || typeof value !== 'string' || value.length > 254)) {
    return res.status(400).json({ error: 'Settings contain an unsupported key or invalid value' });
  }
  const email = req.body.maintenanceEmail;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'maintenanceEmail is invalid' });
  if (req.body.luxThreshold !== undefined && (!/^\d+(\.\d+)?$/.test(req.body.luxThreshold) || Number(req.body.luxThreshold) > 10000)) {
    return res.status(400).json({ error: 'luxThreshold must be between 0 and 10000' });
  }
  const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  entries.forEach(([k, v]) => stmt.run(k, String(v)));
  stmt.finalize((err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Settings saved to SQLite' });
  });
});

function startServer(port = PORT) {
  return db.ready.catch((error) => {
    console.error('[SQLite] Initialization failed:', error.message);
  }).then(() => new Promise((resolve, reject) => {
    const server = app.listen(port, () => {
      console.log(`[SmartLight AI Server] Running on http://localhost:${server.address().port}`);
      resolve(server);
    });
    server.once('error', reject);
  }));
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('[SmartLight AI Server] Startup failed:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
