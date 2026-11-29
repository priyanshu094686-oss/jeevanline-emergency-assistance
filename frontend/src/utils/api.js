const API_BASE = '/api';

async function safeFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}`);
  }
  return res.json();
}

export async function fetchHealth() {
  return safeFetch('/health');
}

export async function fetchContacts() {
  return safeFetch('/contacts');
}

export async function createContactApi(contact) {
  return safeFetch('/contacts', { method: 'POST', body: JSON.stringify(contact) });
}

export async function updateContactApi(id, updates) {
  return safeFetch(`/contacts/${id}`, { method: 'PUT', body: JSON.stringify(updates) });
}

export async function deleteContactApi(id) {
  return safeFetch(`/contacts/${id}`, { method: 'DELETE' });
}

export async function fetchIncidents() {
  return safeFetch('/incidents');
}

export async function createIncidentApi(incident) {
  return safeFetch('/incidents', { method: 'POST', body: JSON.stringify(incident) });
}

export async function updateIncidentStatusApi(id, responderStatus) {
  return safeFetch(`/incidents/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ responderStatus })
  });
}

export async function createDemoAlertApi(payload) {
  return safeFetch('/alerts/demo', { method: 'POST', body: JSON.stringify(payload) });
}
