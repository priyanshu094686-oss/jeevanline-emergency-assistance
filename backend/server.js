const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const DEFAULT_DB = {
  contacts: [
    {
      id: 'c-1',
      name: 'Rajesh Sharma (Father)',
      phone: '+91 98100 00001',
      relation: 'Family',
      notify: true,
      demo: true
    },
    {
      id: 'c-2',
      name: 'Priya Verma (Sister)',
      phone: '+91 98100 00002',
      relation: 'Family',
      notify: true,
      demo: true
    },
    {
      id: 'c-3',
      name: 'Campus Security Desk',
      phone: '+91 98100 00003',
      relation: 'Local Help',
      notify: false,
      demo: true
    }
  ],
  incidents: [
    {
      id: 'INC-1001',
      incidentType: 'Road Accident',
      description: 'Mera bike slip ho gaya hai near Sector 14 underpass, minor leg injury.',
      language: 'hi-IN',
      languageLabel: 'Hindi / Hinglish',
      location: {
        available: true,
        latitude: 28.4595,
        longitude: 77.0266,
        accuracy: 25,
        address: 'Sector 14 Underpass, Gurugram (Demo Sample)',
        source: 'demo-seed'
      },
      severity: 'High',
      missingInfo: ['Exact landmark or lane direction'],
      alertStatus: 'Demo Alert Sent',
      responderStatus: 'Responding',
      notifiedContacts: ['Rajesh Sharma (Father)', 'Priya Verma (Sister)'],
      createdAt: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
      simulated: true
    },
    {
      id: 'INC-1002',
      incidentType: 'Medical Emergency',
      description: 'Elderly neighbour having sudden chest pain and difficulty breathing.',
      language: 'en-IN',
      languageLabel: 'English',
      location: {
        available: false,
        latitude: null,
        longitude: null,
        accuracy: null,
        address: 'Block C, Model Town, Ludhiana (Demo Sample)',
        source: 'manual'
      },
      severity: 'Critical',
      missingInfo: ['Patient age', 'Consciousness status'],
      alertStatus: 'Demo Alert Sent',
      responderStatus: 'Pending',
      notifiedContacts: ['Priya Verma (Sister)'],
      createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      simulated: true
    }
  ],
  alerts: []
};

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDb();
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : DEFAULT_DB.contacts,
      incidents: Array.isArray(parsed.incidents) ? parsed.incidents : DEFAULT_DB.incidents,
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : []
    };
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
}

function writeDb(db) {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

const KEYWORD_RULES = [
  {
    type: 'Road Accident',
    severity: 'High',
    keywords: [
      'accident', 'crash', 'collision', 'hit', 'bike', 'car', 'bus', 'truck',
      'road', 'highway', 'takkar', 'gir gaya', 'gir gayi', 'slip', 'chot',
      'dughatna', 'durghatna', 'sadak', 'hadssa', 'hadsa', 'vehicle'
    ]
  },
  {
    type: 'Medical Emergency',
    severity: 'Critical',
    keywords: [
      'medical', 'ambulance', 'hospital', 'doctor', 'chest pain', 'heart',
      'breathing', 'unconscious', 'bleeding', 'blood', 'khoon', 'behosh',
      'saans', 'dard', 'tabiyat', 'bimar', 'beemar', 'seizure', 'stroke',
      'chakkar', 'injured', 'injury', 'fracture'
    ]
  },
  {
    type: 'Fire',
    severity: 'Critical',
    keywords: [
      'fire', 'smoke', 'burn', 'burning', 'blast', 'explosion', 'cylinder',
      'aag', 'dhuan', 'jal', 'spark', 'short circuit'
    ]
  },
  {
    type: 'Personal Safety',
    severity: 'High',
    keywords: [
      'safety', 'police', 'stalking', 'following', 'attack', 'fight', 'harass',
      'robbery', 'theft', 'threat', 'danger', 'bachao', 'khatra', 'chori',
      'gunda', 'unsafe', 'scared', 'dar', 'picha', 'peecha', 'madad'
    ]
  }
];

function classifyText(text = '') {
  const lower = String(text).toLowerCase().trim();
  if (!lower || lower.length < 4) {
    return {
      incidentType: 'Other Emergency',
      severity: 'Medium',
      confidence: 'low',
      matchedKeywords: [],
      needsClarification: true,
      mode: 'local-keyword-classifier'
    };
  }

  let best = null;
  for (const rule of KEYWORD_RULES) {
    const matched = rule.keywords.filter((kw) => lower.includes(kw));
    if (matched.length > 0 && (!best || matched.length > best.matched.length)) {
      best = { rule, matched };
    }
  }

  if (!best) {
    return {
      incidentType: 'Other Emergency',
      severity: 'Medium',
      confidence: 'low',
      matchedKeywords: [],
      needsClarification: true,
      mode: 'local-keyword-classifier'
    };
  }

  return {
    incidentType: best.rule.type,
    severity: best.rule.severity,
    confidence: best.matched.length >= 2 ? 'high' : 'medium',
    matchedKeywords: best.matched,
    needsClarification: false,
    mode: 'local-keyword-classifier'
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'JeevanLine Prototype API',
    mode: 'offline-ready-demo',
    externalServicesConfigured: {
      smsGateway: false,
      whatsappApi: false,
      externalAiLlm: false
    },
    timestamp: new Date().toISOString()
  });
});

// Local keyword classification endpoint
app.post('/api/classify', (req, res) => {
  const { text } = req.body || {};
  res.json(classifyText(text));
});

// Contacts CRUD
app.get('/api/contacts', (_req, res) => {
  const db = readDb();
  res.json({ contacts: db.contacts });
});

app.post('/api/contacts', (req, res) => {
  const { name, phone, relation, notify } = req.body || {};
  if (!name || !phone) {
    return res.status(400).json({ error: 'Name and phone number are required.' });
  }
  const db = readDb();
  const contact = {
    id: `c-${Date.now()}`,
    name: String(name).trim(),
    phone: String(phone).trim(),
    relation: relation ? String(relation).trim() : 'Trusted Contact',
    notify: notify !== false,
    demo: false
  };
  db.contacts.push(contact);
  writeDb(db);
  res.status(201).json({ contact });
});

app.put('/api/contacts/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const idx = db.contacts.findIndex((c) => c.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Contact not found.' });
  }
  const existing = db.contacts[idx];
  db.contacts[idx] = {
    ...existing,
    name: req.body.name !== undefined ? String(req.body.name).trim() : existing.name,
    phone: req.body.phone !== undefined ? String(req.body.phone).trim() : existing.phone,
    relation: req.body.relation !== undefined ? String(req.body.relation).trim() : existing.relation,
    notify: req.body.notify !== undefined ? Boolean(req.body.notify) : existing.notify
  };
  writeDb(db);
  res.json({ contact: db.contacts[idx] });
});

app.delete('/api/contacts/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.contacts = db.contacts.filter((c) => c.id !== id);
  writeDb(db);
  res.json({ ok: true });
});

// Incidents & Responder Dashboard
app.get('/api/incidents', (_req, res) => {
  const db = readDb();
  res.json({ incidents: db.incidents });
});

app.post('/api/incidents', (req, res) => {
  const payload = req.body || {};
  if (!payload.description || !String(payload.description).trim()) {
    return res.status(400).json({ error: 'Incident description is required.' });
  }
  const db = readDb();
  const now = new Date().toISOString();
  const incident = {
    id: payload.id || `INC-${Math.floor(1000 + Math.random() * 9000)}`,
    incidentType: payload.incidentType || 'Other Emergency',
    description: String(payload.description).trim(),
    language: payload.language || 'en-IN',
    languageLabel: payload.languageLabel || 'English',
    location: payload.location || { available: false, address: 'Not provided', source: 'none' },
    severity: payload.severity || 'High',
    missingInfo: Array.isArray(payload.missingInfo) ? payload.missingInfo : [],
    alertStatus: payload.alertStatus || 'Demo Alert Sent',
    responderStatus: 'Pending',
    notifiedContacts: Array.isArray(payload.notifiedContacts) ? payload.notifiedContacts : [],
    createdAt: payload.createdAt || now,
    updatedAt: now,
    simulated: true
  };
  db.incidents.unshift(incident);
  writeDb(db);
  res.status(201).json({
    incident,
    simulated: true,
    notice: 'Demo alert recorded locally. No real SMS, WhatsApp, or emergency dispatch was triggered.'
  });
});

app.patch('/api/incidents/:id/status', (req, res) => {
  const { id } = req.params;
  const { responderStatus } = req.body || {};
  const allowed = ['Pending', 'Acknowledged', 'Responding', 'Resolved'];
  if (!allowed.includes(responderStatus)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }
  const db = readDb();
  const idx = db.incidents.findIndex((inc) => inc.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Incident not found.' });
  }
  db.incidents[idx].responderStatus = responderStatus;
  db.incidents[idx].updatedAt = new Date().toISOString();
  writeDb(db);
  res.json({ incident: db.incidents[idx] });
});

// Simulated Demo Alert Endpoint
app.post('/api/alerts/demo', (req, res) => {
  const { incidentId, contacts } = req.body || {};
  const db = readDb();
  const alertRecord = {
    id: `ALT-${Date.now()}`,
    incidentId: incidentId || null,
    contacts: Array.isArray(contacts) ? contacts : [],
    status: 'Demo Alert Sent',
    simulated: true,
    smsGatewayConfigured: false,
    message: 'Simulated notification logged. External SMS/WhatsApp service not configured in prototype.',
    createdAt: new Date().toISOString()
  };
  db.alerts.unshift(alertRecord);
  writeDb(db);
  res.status(201).json({ alert: alertRecord });
});

// Serve built frontend in production / Docker
const FRONTEND_DIST = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API route not found' });
    }
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      message: 'JeevanLine Backend is running. Build frontend (npm run build) to serve UI on port 3000.'
    });
  });
}

app.listen(PORT, HOST, () => {
  console.log(`JeevanLine server listening on http://${HOST}:${PORT}`);
});
