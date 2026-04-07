/**
 * Podcast Index API helpers
 * Used in StableKraft, bowl-after-bowl, stophammer
 */

const PI_API_BASE = 'https://api.podcastindex.org/api/1.0';

export interface PodcastIndexAuth {
  apiKey: string;
  apiSecret: string;
}

/** Generate Podcast Index auth headers */
export function getPodcastIndexHeaders(auth: PodcastIndexAuth): Record<string, string> {
  const apiHeaderTime = Math.floor(Date.now() / 1000);
  const encoder = new TextEncoder();
  // SHA-1 hash of apiKey + apiSecret + time (browser SubtleCrypto)
  // Caller must supply the hash — see getPodcastIndexHeadersAsync for browser impl
  return {
    'X-Auth-Key': auth.apiKey,
    'X-Auth-Date': String(apiHeaderTime),
    'User-Agent': 'V4VApp/1.0',
  };
}

/** Generate Podcast Index auth headers (async, browser SubtleCrypto) */
export async function getPodcastIndexHeadersAsync(
  auth: PodcastIndexAuth
): Promise<Record<string, string>> {
  const apiHeaderTime = Math.floor(Date.now() / 1000);
  const hashInput = auth.apiKey + auth.apiSecret + apiHeaderTime;
  const msgBuffer = new TextEncoder().encode(hashInput);
  const hashBuffer = await crypto.subtle.digest('SHA-1', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  return {
    'X-Auth-Key': auth.apiKey,
    'X-Auth-Date': String(apiHeaderTime),
    'X-Auth-Hash': hash,
    'User-Agent': 'V4VApp/1.0',
  };
}

export interface PIFeed {
  id: number;
  title: string;
  url: string;
  originalUrl: string;
  link: string;
  description: string;
  author: string;
  image: string;
  artwork: string;
  lastUpdateTime: number;
  podcastGuid: string;
  value?: {
    model: { type: string; method: string; suggested: string };
    destinations: Array<{
      name: string;
      address: string;
      type: string;
      split: number;
      customKey?: string;
      customValue?: string;
      fee?: boolean;
    }>;
  };
}

/** Search for podcasts by term */
export async function searchPodcasts(
  term: string,
  auth: PodcastIndexAuth
): Promise<PIFeed[]> {
  const headers = await getPodcastIndexHeadersAsync(auth);
  const res = await fetch(`${PI_API_BASE}/search/byterm?q=${encodeURIComponent(term)}&pretty`, { headers });
  if (!res.ok) throw new Error(`Podcast Index search failed: ${res.status}`);
  const data = await res.json();
  return data.feeds ?? [];
}

/** Get a feed by its podcast GUID */
export async function getFeedByGuid(guid: string, auth: PodcastIndexAuth): Promise<PIFeed | null> {
  const headers = await getPodcastIndexHeadersAsync(auth);
  const res = await fetch(`${PI_API_BASE}/podcasts/byguid?guid=${guid}&pretty`, { headers });
  if (!res.ok) return null;
  const data = await res.json();
  return data.feed ?? null;
}
