// All communication with the Express backend lives in this file, so the
// components never call fetch directly.

const BASE_URL = '/api/applications';

export class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors; // e.g. { company: "Company is required" }
  }
}

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError(
      'Cannot reach the server. Check that the backend is running on port 5000.',
      0
    );
  }

  if (response.status === 204) return null;

  let body = null;
  try {
    body = await response.json();
  } catch {
    // Response had no JSON body; handled below.
  }

  if (!response.ok) {
    throw new ApiError(
      body?.message || `Request failed with status ${response.status}.`,
      response.status,
      body?.errors
    );
  }

  return body;
}

export async function getApplications({ status = '', search = '' } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (search) params.set('search', search);
  const query = params.toString();
  const body = await request(query ? `${BASE_URL}?${query}` : BASE_URL);
  return Array.isArray(body) ? body : [];
}

// Expected shape (raw MongoDB aggregation): [{ _id: "Applied", count: 3 }, ...]
export async function getStats() {
  const body = await request(`${BASE_URL}/stats`);
  return Array.isArray(body) ? body : [];
}

export function createApplication(data) {
  return request(BASE_URL, { method: 'POST', body: JSON.stringify(data) });
}

export function updateApplication(id, data) {
  return request(`${BASE_URL}/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}

export function deleteApplication(id) {
  return request(`${BASE_URL}/${id}`, { method: 'DELETE' });
}
