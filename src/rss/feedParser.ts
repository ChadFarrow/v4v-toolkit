import type { ValueBlock, ValueRecipient } from "../v4v/splits.js";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PodcastFeedMeta {
  title: string;
  description?: string;
  author?: string;
  imageUrl?: string;
  feedUrl?: string;
  guid?: string;
  value?: ValueBlock;
}

export interface PodcastEpisode {
  guid: string;
  title: string;
  description?: string;
  enclosureUrl: string;
  enclosureType: string;
  enclosureLength?: number;
  duration?: number;        // seconds
  pubDate?: string;
  imageUrl?: string;
  value?: ValueBlock;       // episode-level override
  chapters?: string;        // URL to chapters file
  transcript?: string;      // URL to transcript
}

// ─── Parsing ─────────────────────────────────────────────────────────────────

/**
 * Parse a podcast:value block from a DOM element.
 * Works with either feed-level or episode-level <podcast:value> elements.
 */
export function parseValueBlock(valueEl: Element): ValueBlock | null {
  const type = valueEl.getAttribute("type");
  const method = valueEl.getAttribute("method");
  if (!type || !method) return null;

  const suggestedAttr = valueEl.getAttribute("suggested");
  const suggested = suggestedAttr ? parseFloat(suggestedAttr) : undefined;

  const recipients: ValueRecipient[] = [];
  const recipientEls = valueEl.querySelectorAll(
    "podcast\\:valueRecipient, valueRecipient"
  );

  recipientEls.forEach((el) => {
    const name = el.getAttribute("name") ?? "";
    const recipType = el.getAttribute("type") as ValueRecipient["type"];
    const address = el.getAttribute("address") ?? "";
    const splitAttr = el.getAttribute("split");
    const split = splitAttr ? parseFloat(splitAttr) : 0;
    const feeAttr = el.getAttribute("fee");
    const fee = feeAttr === "true";
    const customKey = el.getAttribute("customKey") ?? undefined;
    const customValue = el.getAttribute("customValue") ?? undefined;

    if (address && split > 0) {
      recipients.push({ name, type: recipType, address, split, fee, customKey, customValue });
    }
  });

  return { type, method, suggested, recipients };
}

/**
 * Parse an RSS feed string into feed metadata + episodes.
 * Uses the browser's DOMParser — works in any modern browser or Tauri WebView.
 */
export function parseFeed(xmlString: string): {
  feed: PodcastFeedMeta;
  episodes: PodcastEpisode[];
} {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, "application/xml");
  const channel = doc.querySelector("channel");
  if (!channel) throw new Error("No <channel> found in feed");

  // Feed-level value block
  const feedValueEl = channel.querySelector(
    ":scope > podcast\\:value, :scope > value"
  );
  const feedValue = feedValueEl ? parseValueBlock(feedValueEl) : undefined;

  const feed: PodcastFeedMeta = {
    title: channel.querySelector(":scope > title")?.textContent?.trim() ?? "",
    description: channel.querySelector(":scope > description")?.textContent?.trim(),
    author:
      channel.querySelector(":scope > itunes\\:author")?.textContent?.trim() ??
      channel.querySelector(":scope > author")?.textContent?.trim(),
    imageUrl:
      channel.querySelector(":scope > image > url")?.textContent?.trim() ??
      channel.querySelector(":scope > itunes\\:image")?.getAttribute("href") ??
      undefined,
    feedUrl: channel.querySelector(":scope > atom\\:link")?.getAttribute("href") ?? undefined,
    guid: channel.querySelector(":scope > podcast\\:guid")?.textContent?.trim(),
    value: feedValue ?? undefined,
  };

  const items = Array.from(channel.querySelectorAll(":scope > item"));
  const episodes: PodcastEpisode[] = items.map((item) => {
    const enclosure = item.querySelector("enclosure");
    const episodeValueEl = item.querySelector("podcast\\:value, value");

    return {
      guid: item.querySelector("guid")?.textContent?.trim() ?? crypto.randomUUID(),
      title: item.querySelector("title")?.textContent?.trim() ?? "Untitled",
      description: item.querySelector("description")?.textContent?.trim(),
      enclosureUrl: enclosure?.getAttribute("url") ?? "",
      enclosureType: enclosure?.getAttribute("type") ?? "audio/mpeg",
      enclosureLength: enclosure?.getAttribute("length")
        ? parseInt(enclosure.getAttribute("length")!, 10)
        : undefined,
      duration: parseDuration(
        item.querySelector("itunes\\:duration")?.textContent?.trim()
      ),
      pubDate: item.querySelector("pubDate")?.textContent?.trim(),
      imageUrl:
        item.querySelector("itunes\\:image")?.getAttribute("href") ?? undefined,
      value: episodeValueEl ? (parseValueBlock(episodeValueEl) ?? undefined) : undefined,
      chapters: item.querySelector("podcast\\:chapters")?.getAttribute("url") ?? undefined,
      transcript: item.querySelector("podcast\\:transcript")?.getAttribute("url") ?? undefined,
    };
  });

  return { feed, episodes };
}

/**
 * Resolve which value block applies to an episode.
 * Episode-level value overrides feed-level if present.
 */
export function resolveValueBlock(
  episode: PodcastEpisode,
  feed: PodcastFeedMeta
): ValueBlock | null {
  return episode.value ?? feed.value ?? null;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Parse iTunes duration string (HH:MM:SS or MM:SS or raw seconds) → seconds.
 */
export function parseDuration(raw?: string): number | undefined {
  if (!raw) return undefined;
  const parts = raw.split(":").map(Number);
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return undefined;
}

/**
 * Format seconds as HH:MM:SS or MM:SS string.
 */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}
