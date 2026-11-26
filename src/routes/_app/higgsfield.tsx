import { createFileRoute } from "@tanstack/react-router";
import { OpenHiggsfieldStudio } from "@/components/OpenHiggsfieldStudio";

export const Route = createFileRoute("/_app/higgsfield")({
  head: () => ({
    meta: [{ title: "Open-Higgsfield Halal Studio — Nur Studio" }],
  }),
  component: HiggsfieldStudioPage,
});

function HiggsfieldStudioPage() {
  return <OpenHiggsfieldStudio />;
}
