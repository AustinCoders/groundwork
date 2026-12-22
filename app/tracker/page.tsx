import type { Metadata } from "next";
import { PageFrame } from "@/components/frame/PageFrame";
import { companyViews, exerciseOf } from "@/app/company-questions/data";
import { companyChoices } from "@/lib/profile/companies";
import { pageMetadata } from "@/lib/metadata";
import { type CompanyInfo, TrackerView } from "./TrackerView";

export const metadata: Metadata = pageMetadata({
  title: "Job application tracker",
  description:
    "Track every application from wishlist to offer: interview rounds with calendar invites, referrals, salary notes and how ready you are for each company.",
  path: "/tracker",
});

function companies(): CompanyInfo[] {
  const views = new Map<string, ReturnType<typeof companyViews>[number]>(companyViews().map((v) => [v.company.id, v]));
  return companyChoices().map((c) => {
    const v = views.get(c.id);
    return {
      id: c.id,
      name: c.name,
      weeks: v?.process?.typicalWeeks ?? "",
      rounds: v?.process?.rounds.map((r) => r.name) ?? [],
      items: v
        ? [
            ...v.design.map((q) => ({ id: q.id })),
            ...v.coding.map((q) => ({ id: q.id, exercise: exerciseOf(q.id) })),
            ...v.lld.map((q) => ({ id: q.id })),
          ]
        : [],
    };
  });
}

export default function TrackerPage() {
  return (
    <PageFrame title="Tracker" mark="◧" accent="yellow" layout="reader" skipLabel="Skip to the tracker">
      <TrackerView companies={companies()} />
    </PageFrame>
  );
}
