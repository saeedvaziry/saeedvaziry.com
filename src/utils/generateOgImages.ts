import { Resvg } from "@resvg/resvg-js";
import { type CollectionEntry } from "astro:content";
import renderOffsetCard from "./og-templates/offset";

function svgBufferToPngBuffer(svg: string) {
  const resvg = new Resvg(svg);
  const pngData = resvg.render();
  return pngData.asPng();
}

export async function generateOgImageForPost(post: CollectionEntry<"blog">) {
  const svg = await renderOffsetCard(post);
  return svgBufferToPngBuffer(svg);
}

export async function generateOgImageForSite() {
  const svg = await renderOffsetCard();
  return svgBufferToPngBuffer(svg);
}
