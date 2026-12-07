import { z } from "zod";

const configSchema = z.object({
  FIXDESK_API_URL: z.url().default("http://localhost:3000"),
  FIXDESK_MCP_EMAIL: z.string().trim().pipe(z.email()),
  FIXDESK_MCP_SECRET: z.string().min(1),
});

export function createApiClient(env: NodeJS.ProcessEnv) {
  const config = configSchema.safeParse(env);
  if (!config.success) {
    const fields = config.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Preverite nastavitve okolja: ${fields}.`);
  }

  const { FIXDESK_API_URL, FIXDESK_MCP_EMAIL, FIXDESK_MCP_SECRET } = config.data;
  const baseUrl = new URL(FIXDESK_API_URL);
  const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(baseUrl.hostname);
  if (
    (baseUrl.protocol !== "https:" && !(baseUrl.protocol === "http:" && isLoopback)) ||
    baseUrl.username || baseUrl.password || baseUrl.search || baseUrl.hash ||
    baseUrl.pathname !== "/"
  ) {
    throw new Error("FIXDESK_API_URL mora biti izvor HTTPS ali lokalni izvor HTTP, brez poti in poverilnic.");
  }

  async function send(path: string, init?: RequestInit) {
    try {
      return await fetch(new URL(path, baseUrl), {
        ...init,
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      throw new Error("Povezava z API-jem FixDesk ni uspela ali je potekla.");
    }
  }

  async function login() {
    const response = await send("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: FIXDESK_MCP_EMAIL, password: FIXDESK_MCP_SECRET }),
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`Prijava računa MCP ni uspela (HTTP ${response.status}).`);
    }

    await response.body?.cancel();
    const tokenCookie = response.headers.getSetCookie()
      .map((cookie) => cookie.split(";", 1)[0])
      .find((cookie) => cookie.startsWith("token=") && cookie.length > "token=".length);
    if (!tokenCookie) throw new Error("FixDesk ob prijavi ni vrnil prijavnega piškotka.");
    return tokenCookie;
  }

  return async function request(path: string, body?: object): Promise<unknown> {
    const headers = new Headers({ Cookie: await login() });
    if (body) headers.set("Content-Type", "application/json");

    const response = await send(path, {
      method: body ? "POST" : "GET",
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      await response.body?.cancel();
      const hint = response.status === 400 && body ? " Preverite podatke in ID kategorije." : "";
      throw new Error(`API FixDesk je zavrnil zahtevo (HTTP ${response.status}).${hint}`);
    }

    try {
      return await response.json();
    } catch {
      throw new Error("API FixDesk je vrnil neveljaven odgovor JSON.");
    }
  };
}
