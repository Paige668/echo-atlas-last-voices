import { createFileRoute } from "@tanstack/react-router";
import { AtlasHome } from "@/components/atlas/AtlasHome";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Echo Atlas — The Earth was never ours alone" },
      {
        name: "description",
        content:
          "An interactive digital natural history atlas. Explore extinct species through place, evidence and story.",
      },
      { property: "og:title", content: "Echo Atlas — The Last Voices" },
      {
        property: "og:description",
        content: "Explore extinct species on a living 3D Earth. The Earth was never ours alone.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AtlasHome,
});
