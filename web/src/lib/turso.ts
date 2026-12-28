import "server-only";
import { createClient, type Client } from "@libsql/client";

let client: Client | undefined;

export function getTursoClient(): Client {
  if (client) {
    return client;
  }

  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    throw new Error("TURSO_DATABASE_URL is not configured.");
  }

  if (!authToken && !url.startsWith("file:")) {
    throw new Error("TURSO_AUTH_TOKEN is required for a remote Turso database.");
  }

  client = createClient({
    url,
    ...(authToken ? { authToken } : {}),
  });

  return client;
}
