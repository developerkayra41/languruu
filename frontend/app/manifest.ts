import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Languruu",
    short_name: "Languruu",
    description: "Yabancı kelime öğrenme uygulaması / Vocabulary learning app",
    start_url: "/",
    display: "standalone",
    background_color: "#291b49",
    theme_color: "#5523bd",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
