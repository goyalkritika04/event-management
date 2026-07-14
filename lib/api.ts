const BASE = 'http://localhost:8000';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

// ─── Auth ────────────────────────────────────────────────
export const api = {
  auth: {
    register: (data: { name: string; email: string; password: string; role?: string }) =>
      request('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (email: string, password: string) => {
      const form = new URLSearchParams({ username: email, password });
      return request<{ access_token: string; user_id: number; name: string; role: string }>(
        '/api/auth/login',
        { method: 'POST', body: form.toString(), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );
    },
    me: () => request('/api/auth/me'),
  },
  events: {
    list: () => request<any[]>('/api/events'),
    get: (id: number) => request<any>(`/api/events/${id}`),
    create: (data: any) => request<any>('/api/events', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => request<any>(`/api/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/api/events/${id}`, { method: 'DELETE' }),
  },
  tasks: {
    list: (eventId: number) => request<any[]>(`/api/events/${eventId}/tasks`),
    create: (eventId: number, data: any) => request<any>(`/api/events/${eventId}/tasks`, { method: 'POST', body: JSON.stringify(data) }),
    update: (eventId: number, taskId: number, data: any) => request<any>(`/api/events/${eventId}/tasks/${taskId}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (eventId: number, taskId: number) => request<any>(`/api/events/${eventId}/tasks/${taskId}`, { method: 'DELETE' }),
  },
  guests: {
    list: (eventId: number) => request<any[]>(`/api/events/${eventId}/guests`),
    create: (eventId: number, data: any) => request<any>(`/api/events/${eventId}/guests`, { method: 'POST', body: JSON.stringify(data) }),
    update: (eventId: number, guestId: number, data: any) => request<any>(`/api/events/${eventId}/guests/${guestId}`, { method: 'PUT', body: JSON.stringify(data) }),
    checkin: (eventId: number, guestId: number) => request<any>(`/api/events/${eventId}/guests/${guestId}/checkin`, { method: 'POST' }),
    delete: (eventId: number, guestId: number) => request<any>(`/api/events/${eventId}/guests/${guestId}`, { method: 'DELETE' }),
  },
  vendors: {
    list: (eventId: number) => request<any[]>(`/api/events/${eventId}/vendors`),
    create: (eventId: number, data: any) => request<any>(`/api/events/${eventId}/vendors`, { method: 'POST', body: JSON.stringify(data) }),
    update: (eventId: number, vendorId: number, data: any) => request<any>(`/api/events/${eventId}/vendors/${vendorId}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (eventId: number, vendorId: number) => request<any>(`/api/events/${eventId}/vendors/${vendorId}`, { method: 'DELETE' }),
  },
  budget: {
    list: (eventId: number) => request<any[]>(`/api/events/${eventId}/budget`),
    summary: (eventId: number) => request<any>(`/api/events/${eventId}/budget/summary`),
    create: (eventId: number, data: any) => request<any>(`/api/events/${eventId}/budget`, { method: 'POST', body: JSON.stringify(data) }),
    update: (eventId: number, itemId: number, data: any) => request<any>(`/api/events/${eventId}/budget/${itemId}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (eventId: number, itemId: number) => request<any>(`/api/events/${eventId}/budget/${itemId}`, { method: 'DELETE' }),
  },
  ai: {
    plan: (prompt: string) => request<any>('/api/ai/plan', { method: 'POST', body: JSON.stringify({ prompt }) }),
  },
};
