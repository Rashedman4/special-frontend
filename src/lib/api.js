export const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

/**
 * Beginner-friendly fetch helper:
 * - parses JSON
 * - throws Error on non-2xx with message
 */
export async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
    },
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const msg = data?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data;
}
