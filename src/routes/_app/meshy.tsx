import { createFileRoute } from "@tanstack/react-router";
import { Meshy3DStudio } from "@/components/Meshy3DStudio";

export const Route = createFileRoute("/_app/meshy")({
  head: () => ({
    meta: [{ title: "Meshy + Blender 4.2 3D Studio — Nur Studio" }],
  }),
  component: MeshyStudioPage,
});

function MeshyStudioPage() {
  return <Meshy3DStudio />;
}
