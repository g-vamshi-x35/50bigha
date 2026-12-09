/** Browser helpers for calling our API routes. Always resolve, never throw. */

export type ApiResult<T = Record<string, unknown>> = (T & { error?: undefined }) | ({ error: string } & Partial<T>);

async function send<T>(url: string, init: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, init);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { error: data.error ?? "Something went wrong. Please try again." };
    return data as T & { error?: undefined };
  } catch {
    return { error: "Network error. Check your connection and try again." };
  }
}

export const postJson = <T = Record<string, unknown>>(url: string, body: unknown, method = "POST") =>
  send<T>(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export const sendForm = <T = Record<string, unknown>>(url: string, form: FormData, method = "POST") =>
  send<T>(url, { method, body: form });

export const del = (url: string) => send(url, { method: "DELETE" });
