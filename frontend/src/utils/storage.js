const KEYS = {
  LANGUAGE: 'jeevanline_language_v1',
  CONTACTS: 'jeevanline_contacts_v1',
  INCIDENTS: 'jeevanline_incidents_v1',
  DRAFT: 'jeevanline_draft_v1'
};

export const SEED_CONTACTS = [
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
];

export const SEED_INCIDENTS = [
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
];

export function loadLanguage() {
  return localStorage.getItem(KEYS.LANGUAGE) || 'en-IN';
}

export function saveLanguage(lang) {
  localStorage.setItem(KEYS.LANGUAGE, lang);
}

export function loadContacts() {
  try {
    const raw = localStorage.getItem(KEYS.CONTACTS);
    if (!raw) {
      localStorage.setItem(KEYS.CONTACTS, JSON.stringify(SEED_CONTACTS));
      return SEED_CONTACTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_CONTACTS;
  } catch {
    return SEED_CONTACTS;
  }
}

export function saveContacts(contacts) {
  localStorage.setItem(KEYS.CONTACTS, JSON.stringify(contacts));
}

export function loadIncidents() {
  try {
    const raw = localStorage.getItem(KEYS.INCIDENTS);
    if (!raw) {
      localStorage.setItem(KEYS.INCIDENTS, JSON.stringify(SEED_INCIDENTS));
      return SEED_INCIDENTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_INCIDENTS;
  } catch {
    return SEED_INCIDENTS;
  }
}

export function saveIncidents(incidents) {
  localStorage.setItem(KEYS.INCIDENTS, JSON.stringify(incidents));
}

export function loadDraftReport() {
  try {
    const raw = localStorage.getItem(KEYS.DRAFT);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveDraftReport(draft) {
  if (!draft) {
    localStorage.removeItem(KEYS.DRAFT);
  } else {
    localStorage.setItem(KEYS.DRAFT, JSON.stringify(draft));
  }
}
