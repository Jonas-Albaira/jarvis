const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'

type FetchOptions = RequestInit & { token?: string }

async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { token, ...init } = options

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: { message: response.statusText } })) as {
      error?: { message?: string }
    }
    throw new Error(body.error?.message ?? `Request failed (${response.status})`)
  }

  return response.json() as Promise<T>
}

export function createApiClient(token: string) {
  return {
    chat: {
      conversations: () =>
        apiFetch<{ conversations: unknown[]; total: number }>('/api/chat/conversations', { token }),

      messages: (id: string) =>
        apiFetch<{ messages: unknown[]; conversation: unknown }>(
          `/api/chat/conversations/${id}/messages`,
          { token }
        ),

      deleteConversation: (id: string) =>
        apiFetch<void>(`/api/chat/conversations/${id}`, { token, method: 'DELETE' }),

      renameConversation: (id: string, title: string) =>
        apiFetch<unknown>(`/api/chat/conversations/${id}`, {
          token,
          method: 'PATCH',
          body: JSON.stringify({ title }),
        }),
    },

    memory: {
      list: () => apiFetch<{ memories: unknown[] }>('/api/memory', { token }),
      search: (q: string) =>
        apiFetch<{ results: unknown[] }>(
          `/api/memory/search?q=${encodeURIComponent(q)}`,
          { token }
        ),
      delete: (id: string) => apiFetch<void>(`/api/memory/${id}`, { token, method: 'DELETE' }),
    },
  }
}

// Streaming chat — returns raw Response so the caller can consume the SSE body
export async function sendMessage(
  token: string,
  payload: { content: string; conversationId?: string }
): Promise<Response> {
  return fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(payload),
  })
}
