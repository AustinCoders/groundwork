import type { Metadata } from "next";
import { PageFrame } from "@/components/frame/PageFrame";
import { pageMetadata } from "@/lib/metadata";
import { UnsubscribeView } from "./UnsubscribeView";

export const metadata: Metadata = pageMetadata({
  title: "Stop emails",
  description: "Turn off Groundwork emails with one click.",
  path: "/unsubscribe",
  index: false,
});

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function UnsubscribePage({ searchParams }: Props) {
  const raw = (await searchParams).t;
  const token = (Array.isArray(raw) ? raw[0] : raw) ?? "";
  return (
    <PageFrame title="Emails" mark="✉" accent="blue" layout="reader" skipLabel="Skip to the email settings">
      <UnsubscribeView token={/^[0-9a-f-]{36}$/i.test(token) ? token.toLowerCase() : ""} />
    </PageFrame>
  );
}
