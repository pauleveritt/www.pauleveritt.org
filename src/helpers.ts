import Eleventy from "@11ty/eleventy";
import { Window } from "happy-dom";

type EleventyResult = {
  url: string;
  content: string;
};

export type EleventyPages = {
  [key: string]: string;
};

export async function generateSite(pathPrefix?: string): Promise<EleventyPages> {
  const elev = new Eleventy("./", "./_tests", { pathPrefix });
  const results = await elev.toJSON();
  return Object.fromEntries(
    results.map((result: EleventyResult) => [result.url, result.content]),
  );
}

export function getEleventyDoc(results: EleventyPages, url: string) {
  const content = results[url];
  if (!content) {
    throw new Error(`No URL found at "${url}"`);
  }

  const window = new Window({ settings: { disableCSSFileLoading: true } });
  return new window.DOMParser().parseFromString(
    content,
    "text/html",
  ) as unknown as Document;
}
