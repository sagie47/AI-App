import type { CheerioAPI } from "cheerio";

export const preStrip = (html: string) => {
  return html
    .replace(/self\.__next_f[\s\S]*?<\/script>/gi, "")
    .replace(/<noscript>[\s\S]*?<\/noscript>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
};

export const normalizeWs = (value: string) =>
  value
    .replace(/\u00A0/g, " ")
    .replace(/\s+/g, " ")
    .replace(/ +([,.;:!?)}])/g, "$1")
    .replace(/([({\[])\s+/g, "$1")
    .trim();

export const stripDomNoise = ($: CheerioAPI) => {
  ["script", "style", "template", "svg", "canvas", "iframe", "form", "nav", "header", "footer"].forEach((selector) => {
    $(selector).remove();
  });
};

const similarity = (a: string, b: string) => {
  const tokensA = new Set(a.split(/\W+/).filter(Boolean));
  const tokensB = new Set(b.split(/\W+/).filter(Boolean));
  const intersection = [...tokensA].filter((token) => tokensB.has(token)).length;
  return intersection / Math.max(1, Math.min(tokensA.size, tokensB.size));
};

export const dedupePush = (arr: string[], val: string, sim = 0.9) => {
  const candidate = val.trim();
  if (!candidate) {
    return;
  }
  const lower = candidate.toLowerCase();
  if (!arr.some((existing) => similarity(existing.toLowerCase(), lower) >= sim)) {
    arr.push(candidate);
  }
};

export const extractLocalBusiness = ($: CheerioAPI) => {
  const result: {
    name?: string | null;
    description?: string | null;
    phone?: string | null;
    address?: string | null;
    hours?: string[];
    social?: string[];
  } = { hours: [], social: [] };

  $('script[type="application/ld+json"]').each((_, element) => {
    const raw = $(element).html()?.trim();
    if (!raw) {
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      const nodes = Array.isArray(parsed) ? parsed : [parsed];
      for (const node of nodes) {
        if (!node || typeof node !== "object") {
          continue;
        }
        const types = Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]];
        if (!types?.includes?.("LocalBusiness")) {
          continue;
        }

        result.name = result.name ?? node.name ?? null;
        result.description = result.description ?? node.description ?? null;
        result.phone = result.phone ?? node.telephone ?? null;

        if (node.address && typeof node.address === "object") {
          const addressNode = node.address;
          const formatted = [
            addressNode.streetAddress,
            addressNode.addressLocality,
            addressNode.addressRegion,
            addressNode.postalCode,
            addressNode.addressCountry,
          ]
            .filter(Boolean)
            .join(", ");
          if (formatted) {
            result.address = result.address ?? formatted;
          }
        }

        const opening = node.openingHoursSpecification;
        const hours = Array.isArray(opening) ? opening : opening ? [opening] : [];
        hours.forEach((spec: any) => {
          const day = Array.isArray(spec.dayOfWeek) ? spec.dayOfWeek.join("/") : spec.dayOfWeek || "";
          const opens = spec.opens ?? "";
          const closes = spec.closes ?? "";
          const line = normalizeWs(`${day}: ${opens}-${closes}`);
          if (line.length > 5) {
            result.hours!.push(line);
          }
        });

        if (Array.isArray(node.sameAs)) {
          result.social!.push(...node.sameAs.filter((entry: any) => typeof entry === "string"));
        }
      }
    } catch {
      // ignore invalid JSON-LD
    }
  });

  result.hours = Array.from(new Set(result.hours));
  result.social = Array.from(new Set(result.social));
  return result;
};

export const extractListByHeading = ($: CheerioAPI, keywords: string[]) => {
  const items: string[] = [];
  $("h2, h3, h4").each((_, heading) => {
    const text = $(heading).text().toLowerCase();
    if (!keywords.some((keyword) => text.includes(keyword))) {
      return;
    }

    $(heading)
      .nextAll("ul, ol")
      .slice(0, 2)
      .each((__, list) => {
        $(list)
          .find("li")
          .each((___, li) => {
            const value = normalizeWs($(li).text());
            if (value.length > 3 && value.length < 220) {
              items.push(value);
            }
          });
      });

    $(heading)
      .nextAll("p")
      .slice(0, 3)
      .each((__, paragraph) => {
        const value = normalizeWs($(paragraph).text());
        if (value.length > 10 && value.length < 240) {
          items.push(value);
        }
      });
  });

  const unique: string[] = [];
  items.forEach((item) => {
    if (!unique.some((existing) => existing.toLowerCase() === item.toLowerCase())) {
      unique.push(item);
    }
  });

  return unique.slice(0, 40);
};

export const PRICING_SENTENCE_SPLIT = /(?<=[.!?])\s+/;
export const CURRENCY_OR_RATE = /(\$|€|£)\s?\d[\d,]*(?:\.\d{2})?|\b\d+\s?(?:\/ft|per\s?(hour|visit|month))\b/i;
export const PHONE_RE = /\+?\d[\d\s().-]{7,}\d/g;
export const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

export const MENU_CTA_BLACKLIST = [
  "home",
  "about",
  "services",
  "gallery",
  "faq",
  "get a quote",
  "book now",
  "toggle menu",
  "close menu",
  "view image",
  "our gallery",
];
