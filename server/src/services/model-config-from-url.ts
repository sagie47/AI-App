import { fetch } from "undici";
import * as cheerio from "cheerio";
import robotsParser from "robots-parser";
import { getDomain } from "tldts";
import {
  preStrip,
  stripDomNoise,
  normalizeWs,
  extractLocalBusiness,
  extractListByHeading,
  dedupePush,
  PRICING_SENTENCE_SPLIT,
  CURRENCY_OR_RATE,
  PHONE_RE,
  EMAIL_RE,
  MENU_CTA_BLACKLIST,
} from "./extract-utils.js";

const createHttpError = (status: number, message: string) =>
  Object.assign(new Error(message), { status });

const KEYWORD_PRIORITY = [
  "about",
  "service",
  "services",
  "contact",
  "locations",
  "pricing",
  "rates",
  "faq",
  "policies",
  "book",
  "booking",
  "schedule",
  "hours",
  "areas",
  "coverage",
  "team",
];
const USER_AGENT = process.env.CRAWLER_USER_AGENT ?? "AI-App-ModelConfigBot/1.0";
const MAX_PAGES = Math.max(1, Number(process.env.CRAWL_MAX_PAGES ?? "7"));
const DEFAULT_PLAYWRIGHT_TIMEOUT = 20000;

interface PageExtract {
  url: string;
  title: string | null;
  sentences: string[];
  phones: string[];
  emails: string[];
  hours: string[];
  services: string[];
  serviceAreas: string[];
  pricing: string[];
  bookingLinks: string[];
  socials: string[];
  faq: Array<{ question: string; answer: string }>;
  biz: {
    name?: string | null;
    description?: string | null;
    address?: string | null;
  };
}

export interface ModelConfigFacts {
  name: string | null;
  domain: string;
  description?: string | null;
  phones: string[];
  emails: string[];
  addresses: string[];
  hours: string[];
  services: string[];
  serviceAreas: string[];
  pricing: string[];
  booking?: string;
  socials: string[];
  faq: Array<{ question: string; answer: string }>;
  sourcePages: Array<{ url: string; title: string | null }>;
  scrapedAt: string;
}

export interface ModelConfigResponse {
  systemPrompt: string;
  summary: string | null;
  facts: ModelConfigFacts;
}

type RobotsClient = ReturnType<typeof robotsParser>;

const maybeRenderWithPlaywright = async (url: string): Promise<string | null> => {
  if (process.env.USE_PLAYWRIGHT !== "1") {
    return null;
  }
  try {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ userAgent: USER_AGENT });
    await page.goto(url, { timeout: DEFAULT_PLAYWRIGHT_TIMEOUT, waitUntil: "domcontentloaded" });
    const html = await page.content();
    await browser.close();
    return html;
  } catch (error) {
    console.warn("playwright rendering failed", error);
    return null;
  }
};

const fetchPage = async (url: string): Promise<string | null> => {
  const rendered = await maybeRenderWithPlaywright(url);
  if (rendered) {
    return preStrip(rendered);
  }

  try {
    const response = await fetch(url, {
      headers: {
        "user-agent": USER_AGENT,
        accept: "text/html,application/xhtml+xml",
      },
    });
    if (!response.ok) {
      return null;
    }
    return preStrip(await response.text());
  } catch {
    return null;
  }
};

const extractPageData = ($: cheerio.CheerioAPI, url: string): PageExtract => {
  stripDomNoise($);

  const title = $("title").first().text().trim() || null;
  const localBiz = extractLocalBusiness($);

  const bodyText = normalizeWs($("body").text());
  const sentences = bodyText
    .split(PRICING_SENTENCE_SPLIT)
    .map((line) => normalizeWs(line))
    .filter(Boolean)
    .filter((sentence) => {
      const lower = sentence.toLowerCase();
      if (lower.length < 3) {
        return false;
      }
      if (MENU_CTA_BLACKLIST.some((menu) => lower === menu || lower.startsWith(`${menu} `) || lower.endsWith(` ${menu}`))) {
        return false;
      }
      if (/\/_next\/|static\/chunks|woff2|twitter:card|og:/.test(lower)) {
        return false;
      }
      if (/function\(|=>|var |const |self\.__next|datalayer/.test(lower)) {
        return false;
      }
      return true;
    });

  const phones: string[] = [];
  if (localBiz.phone) {
    dedupePush(phones, localBiz.phone, 0.95);
  }
  const phoneMatches = bodyText.match(PHONE_RE) ?? [];
  phoneMatches.forEach((match) => dedupePush(phones, match, 0.92));

  const emails: string[] = [];
  const emailMatches = bodyText.match(EMAIL_RE) ?? [];
  emailMatches.forEach((match) => dedupePush(emails, match.toLowerCase(), 0.95));

  const textualHours = Array.from(
    bodyText.matchAll(
      /(mon(day)?|tue(sday)?|wed(nesday)?|thu(rsday)?|fri(day)?|sat(urday)?|sun(day)?)\s*[:\-]\s*[0-2]?\d:\d{2}\s*-\s*[0-2]?\d:\d{2}/gi,
    ),
  ).map((match) => normalizeWs(match[0]));
  const hours: string[] = [];
  (localBiz.hours ?? []).forEach((line) => dedupePush(hours, line, 0.92));
  textualHours.forEach((line) => dedupePush(hours, line, 0.92));

  const services = extractListByHeading($, ["service", "detail", "package", "repair", "what we do"]);
  const serviceAreas = extractListByHeading($, ["area", "coverage", "location", "neighborhood", "city"]);

  const pricing = sentences.filter((sentence) => CURRENCY_OR_RATE.test(sentence)).slice(0, 20);

  const bookingLinks: string[] = [];
  $("a[href], button").each((_, element) => {
    const el = $(element);
    const text = normalizeWs(el.text()).toLowerCase();
    if (!text) {
      return;
    }
    if (/(book|schedule|appointment|quote|get started)/i.test(text)) {
      const href = el.attr("href");
      if (href) {
        try {
          const absolute = new URL(href, url).toString();
          dedupePush(bookingLinks, absolute, 0.95);
        } catch {
          // ignore invalid URLs
        }
      }
    }
  });

  const socials = new Set<string>(localBiz.social ?? []);
  $("a[href]").each((_, anchor) => {
    const href = $(anchor).attr("href") ?? "";
    if (/(instagram\.com|facebook\.com|tiktok\.com|x\.com|twitter\.com|youtube\.com|linkedin\.com)/i.test(href)) {
      try {
        socials.add(new URL(href, url).toString());
      } catch {
        // ignore non-URL values
      }
    }
  });

  const faq: Array<{ question: string; answer: string }> = [];
  $("h2, h3, h4").each((_, heading) => {
    const question = normalizeWs($(heading).text());
    if (!question) {
      return;
    }
    const lower = question.toLowerCase();
    if (!lower.includes("faq") && !question.includes("?")) {
      return;
    }
    let answer = "";
    let next = $(heading).next();
    while (next.length) {
      if (next.is("p")) {
        answer = normalizeWs(next.text());
        break;
      }
      if (next.is("ul, ol")) {
        answer = next
          .find("li")
          .map((__, li) => normalizeWs($(li).text()))
          .get()
          .filter(Boolean)
          .join("; ");
        break;
      }
      if (next.is("h1, h2, h3, h4")) {
        break;
      }
      next = next.next();
    }
    if (answer) {
      faq.push({ question, answer });
    }
  });

  return {
    url,
    title,
    sentences: sentences.slice(0, 20),
    phones,
    emails,
    hours,
    services,
    serviceAreas,
    pricing,
    bookingLinks,
    socials: Array.from(socials),
    faq,
    biz: {
      name: localBiz.name ?? null,
      description: localBiz.description ?? null,
      address: localBiz.address ?? null,
    },
  };
};

const prioritizeLinks = (links: string[]): string[] => {
  const scored = links.map((link) => {
    const lower = link.toLowerCase();
    const score = KEYWORD_PRIORITY.reduce((sum, keyword) => (lower.includes(keyword) ? sum + 1 : sum), 0);
    return { link, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.link);
};

const sanitizeForDomain = (candidate: string, baseDomain: string | null): string | null => {
  try {
    const parsed = new URL(candidate);
    const domain = getDomain(parsed.hostname);
    if (!baseDomain || !domain || domain !== baseDomain) {
      return null;
    }
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return null;
  }
};

const uniq = (values: string[], threshold = 0.9) => {
  const result: string[] = [];
  values.forEach((value) => dedupePush(result, value, threshold));
  return result;
};

const composeSystemPrompt = (facts: ModelConfigFacts, summary: string | null): string => {
  const lines: string[] = [];
  const businessName = facts.name ?? "this business";
  lines.push(`You are the voice assistant for ${businessName}. Provide concise, confident answers and collect caller details when appropriate.`);

  if (summary) {
    lines.push(`Business summary: ${summary}`);
  } else if (facts.description) {
    lines.push(`Business summary: ${facts.description}`);
  }

  if (facts.services.length) {
    lines.push("Primary services:");
    facts.services.forEach((service) => lines.push(`- ${service}`));
  }

  if (facts.serviceAreas.length) {
    lines.push("Service coverage:");
    facts.serviceAreas.forEach((area) => lines.push(`- ${area}`));
  }

  if (facts.pricing.length) {
    lines.push("Pricing guidance:");
    facts.pricing.slice(0, 5).forEach((price) => lines.push(`- ${price}`));
  }

  if (facts.booking) {
    lines.push("Booking instructions: Offer to direct callers to online booking when relevant.");
    lines.push(`- Online booking: ${facts.booking}`);
  }

  if (facts.hours.length) {
    lines.push("Business hours:");
    facts.hours.slice(0, 7).forEach((hour) => lines.push(`- ${hour}`));
  }

  if (facts.faq.length) {
    lines.push("FAQ to leverage:");
    facts.faq.slice(0, 5).forEach((faq) => {
      lines.push(`Q: ${faq.question}`);
      if (faq.answer) {
        lines.push(`A: ${faq.answer}`);
      }
    });
  }

  if (facts.phones.length || facts.emails.length) {
    const contactLines: string[] = [];
    facts.phones.slice(0, 2).forEach((phone) => contactLines.push(`Phone: ${phone}`));
    facts.emails.slice(0, 2).forEach((email) => contactLines.push(`Email: ${email}`));
    if (contactLines.length) {
      lines.push("Contact escalation details:");
      contactLines.forEach((line) => lines.push(`- ${line}`));
    }
  }

  lines.push("Always verify caller details before ending the call and log important notes. Offer to connect to a human when requests fall outside these details.");

  return lines.join("\n");
};

const maybeSummarize = async (facts: ModelConfigFacts): Promise<string | null> => {
  if (process.env.OLLAMA !== "1") {
    return null;
  }

  const endpoint = process.env.OLLAMA_ENDPOINT || "http://127.0.0.1:11434/api/generate";
  const model = process.env.OLLAMA_MODEL || "llama3.1:8b";
  const promptParts: string[] = [];

  if (facts.description) {
    promptParts.push(`Description: ${facts.description}`);
  }
  if (facts.services.length) {
    promptParts.push(`Services: ${facts.services.join(", ")}`);
  }
  if (facts.serviceAreas.length) {
    promptParts.push(`Areas: ${facts.serviceAreas.join(", ")}`);
  }

  if (!promptParts.length) {
    return null;
  }

  const payload = {
    model,
    prompt: `Summarize the business in two concise sentences focusing on services and differentiators.\n${promptParts.join("\n")}`,
    stream: false,
  };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    const summary = typeof data?.response === "string" ? data.response.trim() : null;
    return summary && summary.length ? summary : null;
  } catch (error) {
    console.warn("ollama summarization failed", error);
    return null;
  }
};

const sanitizeQueueLinks = (
  links: string[],
  robots: RobotsClient,
  domain: string | null,
  visited: Set<string>,
  queue: string[],
) => {
  prioritizeLinks(Array.from(new Set(links))).forEach((link) => {
    const sameDomain = sanitizeForDomain(link, domain);
    if (!sameDomain) {
      return;
    }
    if (visited.has(sameDomain) || queue.includes(sameDomain)) {
      return;
    }
    if (!isAllowed(robots, sameDomain)) {
      return;
    }
    queue.push(sameDomain);
  });
};

const loadRobots = async (origin: string): Promise<RobotsClient> => {
  const robotsUrl = `${origin}/robots.txt`;
  try {
    const response = await fetch(robotsUrl, {
      headers: {
        "user-agent": USER_AGENT,
        accept: "text/plain",
      },
    });
    if (!response.ok) {
      return robotsParser(robotsUrl, "User-agent: *\nAllow: /");
    }
    const body = await response.text();
    return robotsParser(robotsUrl, body);
  } catch {
    return robotsParser(robotsUrl, "User-agent: *\nAllow: /");
  }
};

const isAllowed = (robots: RobotsClient, url: string): boolean => {
  try {
    return robots.isAllowed(url, USER_AGENT) !== false;
  } catch {
    return true;
  }
};

export const buildModelConfigFromUrl = async (inputUrl: string): Promise<ModelConfigResponse> => {
  const normalizedUrl =
    inputUrl.startsWith("http://") || inputUrl.startsWith("https://")
      ? inputUrl
      : `https://${inputUrl}`;

  let initial: URL;
  try {
    initial = new URL(normalizedUrl);
  } catch {
    throw createHttpError(400, "Invalid URL supplied.");
  }

  const domain = getDomain(initial.hostname);
  if (!domain) {
    throw createHttpError(400, "Unable to determine domain for supplied URL.");
  }

  const origin = `${initial.protocol}//${initial.host}`;
  const robots = await loadRobots(origin);
  const visited = new Set<string>();
  const queue: string[] = [initial.toString()];
  const results: PageExtract[] = [];

  while (queue.length && results.length < MAX_PAGES) {
    const current = queue.shift()!;
    if (visited.has(current)) {
      continue;
    }
    visited.add(current);

    if (!isAllowed(robots, current)) {
      continue;
    }

    const raw = await fetchPage(current);
    if (!raw) {
      continue;
    }

    const $ = cheerio.load(raw);
    const extract = extractPageData($, current);
    results.push(extract);

    const links: string[] = [];
    $("a[href]").each((_, element) => {
      const href = $(element).attr("href");
      if (!href) {
        return;
      }
      try {
        const absolute = new URL(href, current).toString();
        links.push(absolute);
      } catch {
        // ignore invalid URLs
      }
    });

    sanitizeQueueLinks(links, robots, domain, visited, queue);
  }

  if (!results.length) {
    throw createHttpError(502, "Unable to retrieve information from the supplied URL.");
  }

  const phones: string[] = [];
  const emails: string[] = [];
  const hours: string[] = [];
  const services: string[] = [];
  const serviceAreas: string[] = [];
  const pricing: string[] = [];
  const socials: string[] = [];
  const faq: Array<{ question: string; answer: string }> = [];

  results.forEach((result) => {
    result.phones.forEach((phone) => dedupePush(phones, phone, 0.92));
    result.emails.forEach((email) => dedupePush(emails, email.toLowerCase(), 0.95));
    result.hours.forEach((entry) => dedupePush(hours, entry, 0.9));
    result.services.forEach((entry) => dedupePush(services, entry, 0.88));
    result.serviceAreas.forEach((entry) => dedupePush(serviceAreas, entry, 0.88));
    result.pricing.forEach((entry) => dedupePush(pricing, entry, 0.85));
    result.socials.forEach((entry) => dedupePush(socials, entry, 0.95));
    result.faq.forEach((entry) => {
      if (!faq.some((existing) => existing.question.toLowerCase() === entry.question.toLowerCase())) {
        faq.push(entry);
      }
    });
  });

  const firstBiz = results.find((result) => result.biz.name || result.biz.description)?.biz;
  const fallbackDescriptionCandidates = results.flatMap((result) => result.sentences);

  const addresses = uniq(
    results
      .map((result) => result.biz.address)
      .filter((value): value is string => Boolean(value)),
    0.9,
  );

  const booking = results.flatMap((result) => result.bookingLinks).find(Boolean);

  const facts: ModelConfigFacts = {
    name: firstBiz?.name ?? results[0]?.title ?? domain ?? null,
    domain,
    description: firstBiz?.description ?? fallbackDescriptionCandidates[0] ?? undefined,
    phones: uniq(phones, 0.92),
    emails: uniq(emails.map((email) => email.toLowerCase()), 0.95),
    addresses,
    hours: uniq(hours, 0.9).slice(0, 20),
    services: uniq(services, 0.88).slice(0, 30),
    serviceAreas: uniq(serviceAreas, 0.88).slice(0, 30),
    pricing: uniq(pricing, 0.85).slice(0, 20),
    booking,
    socials: uniq(socials, 0.95),
    faq: faq.slice(0, 12),
    sourcePages: results.map((result) => ({ url: result.url, title: result.title })),
    scrapedAt: new Date().toISOString(),
  };

  const summary = await maybeSummarize(facts);
  const systemPrompt = composeSystemPrompt(facts, summary);

  return {
    systemPrompt,
    summary,
    facts,
  };
};
