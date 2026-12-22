import { cache } from "react";
import { accountConfig } from "@/lib/account/config";
import { readCertificate, type Certificate } from "@/lib/certificates";

export const fetchCertificate = cache(async (code: string): Promise<Certificate | null> => {
  const config = accountConfig();
  if (!config) return null;
  let res: Response;
  try {
    res = await fetch(`${config.url}/rest/v1/rpc/cert_get`, {
      method: "POST",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code }),
      next: { revalidate: 300, tags: [`certificate:${code}`] },
      signal: AbortSignal.timeout(6000),
    });
  } catch {
    return null;
  }
  if (!res.ok) return null;
  const body: unknown = await res.json().catch(() => null);
  if (!body || typeof body !== "object" || (body as { status?: unknown }).status !== "ok") return null;
  const cert = readCertificate((body as { certificate?: unknown }).certificate);
  return cert && cert.code === code ? cert : null;
});
