import type { Metadata } from "next";
import { PageFrame } from "@/components/frame/PageFrame";
import { certTracks } from "@/lib/certTracks";
import { pageMetadata } from "@/lib/metadata";
import { CertificatesView } from "./CertificatesView";

export const metadata: Metadata = pageMetadata({
  title: "Certificates",
  description:
    "A free certificate for every Groundwork track you finish: JavaScript, React, DSA, System Design and Git. Each one has a public link anyone can check, and adds to LinkedIn in one click.",
  path: "/certificates",
});

export default function CertificatesPage() {
  return (
    <PageFrame title="Certificates" mark="✪" accent="orange" layout="reader" skipLabel="Skip to the certificates">
      <CertificatesView tracks={certTracks()} />
    </PageFrame>
  );
}
