import { supabaseBrowser } from '@/lib/auth/supabase-browser';

async function buildHeaders(init?: HeadersInit) {
  const headers = new Headers(init);
  const { data } = await supabaseBrowser.auth.getSession();
  const token = data.session?.access_token;
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return headers;
}

export const apiClient = {
  async get<T>(url: string): Promise<T> {
    const response = await fetch(url, { headers: await buildHeaders() });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },
  async post<T>(url: string, body?: unknown): Promise<T> {
    const response = await fetch(url, {
      method: 'POST',
      headers: await buildHeaders({ 'Content-Type': 'application/json' }),
      body: body ? JSON.stringify(body) : undefined
    });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },
  async postForm<T>(url: string, formData: FormData): Promise<T> {
    const response = await fetch(url, { method: 'POST', headers: await buildHeaders(), body: formData });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  }
};
