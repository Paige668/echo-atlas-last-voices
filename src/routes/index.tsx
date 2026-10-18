import { createFileRoute } from "@tanstack/react-router";
import { AtlasHome } from "@/components/atlas/AtlasHome";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Echo Atlas — Where lost voices still echo." },
      {
        name: "description",
        content:
          "An interactive digital natural history atlas. Explore extinct species through place, evidence and story.",
      },
      { property: "og:title", content: "Echo Atlas — The Last Voices" },
      {
        property: "og:description",
        content:
          "An interactive memorial atlas of extinct species, tracing lost lives through place, story, and evidence.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AtlasHome,
});
