const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim();
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export class SupabaseRequestError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "SupabaseRequestError";
    this.status = status;
    this.code = code;
  }
}

function getConfig() {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Error(
      "Supabase configuration is missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.",
    );
  }

  return {
    url: SUPABASE_URL.replace(/\/+$/, ""),
    key: SUPABASE_PUBLISHABLE_KEY,
  };
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const config = getConfig();

  const response = await fetch(`${config.url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...options.headers,
    },
  });

  const responseText = await response.text();

  let data: unknown = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  if (!response.ok) {
    const errorData =
      typeof data === "object" && data !== null
        ? (data as Record<string, unknown>)
        : {};

    const message =
      typeof errorData.message === "string"
        ? errorData.message
        : typeof errorData.error_description === "string"
          ? errorData.error_description
          : "تعذر الاتصال بقاعدة البيانات.";

    const code =
      typeof errorData.code === "string" ? errorData.code : undefined;

    throw new SupabaseRequestError(message, response.status, code);
  }

  return data as T;
}

export function supabaseSelect<T>(query: string): Promise<T> {
  return request<T>(query, {
    method: "GET",
  });
}

export function supabaseRpc<T>(
  functionName: string,
  payload: Record<string, unknown>,
): Promise<T> {
  if (!/^[a-z_][a-z0-9_]*$/i.test(functionName)) {
    throw new Error("Invalid Supabase function name.");
  }

  return request<T>(`rpc/${functionName}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
