import type { Metadata } from "next";
import { PageFrame } from "@/components/frame/PageFrame";
import { pageMetadata } from "@/lib/metadata";
import { MemberProfileView } from "./MemberProfileView";

type Params = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params;
  const name = decodeURIComponent(username).toLowerCase();
  return pageMetadata({
    title: `@${name}`,
    description: "A developer on Groundwork.",
    path: `/people/${name}`,
    index: false,
  });
}

export default async function MemberProfilePage({ params }: Params) {
  const { username } = await params;
  const name = decodeURIComponent(username).toLowerCase();
  return (
    <PageFrame
      title="Profile"
      mark="◉"
      accent="blue"
      layout="reader"
      back={{ href: "/people", label: "People" }}
      skipLabel="Skip to the profile"
    >
      <MemberProfileView username={name} />
    </PageFrame>
  );
}
