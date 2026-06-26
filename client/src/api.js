const API_BASE = import.meta.env.VITE_API_URL || '';

export async function submitLead(data) {
  const res = await fetch(`${API_BASE}/api/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to submit lead');
  return json;
}

export async function fetchDashboard() {
  const res = await fetch(`${API_BASE}/api/dashboard`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to fetch dashboard');
  return json;
}
