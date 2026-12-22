import { fetchCertificate } from "@/lib/certFetch";
import { formatCode, parseCode } from "@/lib/certificates";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "A Groundwork certificate";
export const revalidate = 300;

export default async function OpengraphImage({ params }: { params: Promise<{ code: string }> }) {
  const code = parseCode((await params).code);
  const cert = code ? await fetchCertificate(code) : null;
  if (!cert || cert.revoked) {
    return ogCard({
      mark: "G",
      kicker: "Groundwork",
      sub: "Certificates",
      headline: "Finish a track, get a certificate",
    });
  }
  return ogCard({
    mark: "G",
    kicker: cert.name,
    sub: "Certificate of completion",
    headline: `${cert.title} track`,
    chips: [`${cert.chapters} chapters`, formatCode(cert.code)],
    accent: "yellow",
  });
}
