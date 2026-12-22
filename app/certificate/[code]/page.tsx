import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/frame/PageFrame";
import { fetchCertificate } from "@/lib/certFetch";
import { CERT_ISSUER, certUrl, formatCode, hoursLabel, linkedInUrl, parseCode } from "@/lib/certificates";
import { pageMetadata } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";
import { CertActions } from "./CertActions";
import styles from "./certificate.module.css";

export const revalidate = 300;

type Params = { params: Promise<{ code: string }> };

function issuedOn(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const code = parseCode((await params).code);
  const cert = code ? await fetchCertificate(code) : null;
  if (!cert) return { title: "Certificate not found", robots: { index: false, follow: false } };
  const base = pageMetadata({
    title: `${cert.name}: ${cert.title} certificate`,
    description: `${cert.name} completed all ${cert.chapters} chapters of the ${cert.title} track on Groundwork. Certificate ${formatCode(cert.code)}.`,
    path: `/certificate/${cert.code}`,
    index: false,
  });
  const image = {
    url: `/certificate/${cert.code}/opengraph-image`,
    width: 1200,
    height: 630,
    alt: `${cert.title} certificate`,
  };
  return {
    ...base,
    openGraph: { ...base.openGraph, images: [image] },
    twitter: { ...base.twitter, card: "summary_large_image", images: [image.url] },
  };
}

export default async function CertificatePage({ params }: Params) {
  const raw = (await params).code;
  const code = parseCode(raw);
  if (!code) notFound();
  const cert = await fetchCertificate(code);
  if (!cert) notFound();
  const link = certUrl(SITE_URL, cert.code);

  return (
    <PageFrame title="Certificate" mark="✪" accent="orange" skipLabel="Skip to the certificate">
      <div className={styles.page}>
        {cert.revoked && (
          <p className={styles.revoked} role="alert">
            This certificate has been withdrawn and is no longer valid.
          </p>
        )}
        <article className={styles.cert} aria-labelledby="cert-name" data-revoked={cert.revoked || undefined}>
          <div className={styles.inner}>
            <p className={styles.brand}>
              <span className={styles.mark} aria-hidden="true">
                G
              </span>
              {CERT_ISSUER}
            </p>
            <p className={styles.kind}>Certificate of completion</p>
            <p className={styles.small}>This certifies that</p>
            <h1 id="cert-name" className={styles.name}>
              {cert.name}
            </h1>
            <p className={styles.small}>completed every chapter of the</p>
            <p className={styles.track}>{cert.title} track</p>
            <p className={styles.detail}>
              {cert.chapters} chapters · {hoursLabel(cert.minutes)} of reading
            </p>
            <dl className={styles.facts}>
              <div>
                <dt>Issued</dt>
                <dd>{issuedOn(cert.issuedAt)}</dd>
              </div>
              <div>
                <dt>Credential ID</dt>
                <dd>{formatCode(cert.code)}</dd>
              </div>
              <div>
                <dt>Check it at</dt>
                <dd className={styles.url}>
                  {link.replace(/^https?:\/\//, "").replace(/\/certificate\/.*$/, "")}/certificate/
                  <wbr />
                  {cert.code}
                </dd>
              </div>
            </dl>
          </div>
        </article>
        <CertActions link={link} linkedIn={cert.revoked ? null : linkedInUrl(cert, SITE_URL)} />
        <p className={styles.note}>
          A Groundwork certificate records that this person read and marked as done every chapter of the track while
          signed in. It is self-paced study, not a proctored exam. <Link href="/certificates">Earn your own →</Link>
        </p>
      </div>
    </PageFrame>
  );
}
