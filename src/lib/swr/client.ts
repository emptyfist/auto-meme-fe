// src/lib/swr/client.ts
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = localStorage.getItem('access_token')
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    throw await response.json()
  }

  return response.json()
}

function toQueryString(
  params: Record<string, string | number | boolean | null | undefined>
): string {
  return Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`
    )
    .join('&')
}

export const client = {
  get: <T>(
    url: string,
    params?: Record<string, string | number | boolean | null | undefined>
  ): Promise<T> => {
    const queryString =
      params && Object.keys(params).length > 0
        ? `?${toQueryString(params)}`
        : ''
    return fetchWithAuth(`${url}${queryString}`) as Promise<T>
  },

  post: <T>(url: string, data: unknown) =>
    fetchWithAuth(url, {
      method: 'POST',
      body: JSON.stringify(data),
    }) as Promise<T>,
}
