import { createFileRoute } from "@tanstack/react-router";
import { PolicyPage } from "@/components/mota/PolicyPage";
import { POLICIES } from "@/lib/policies";

const policy = POLICIES.privacidade;

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: `${policy.title} | Mota` },
      { name: "description", content: policy.description },
      { property: "og:title", content: `${policy.title} | Mota` },
      { property: "og:description", content: policy.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <PolicyPage policy={policy} />,
});
