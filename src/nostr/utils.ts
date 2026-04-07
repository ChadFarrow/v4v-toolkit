// ─── Types ───────────────────────────────────────────────────────────────────

export interface NostrProfile {
  pubkey: string;
  name?: string;
  displayName?: string;
  about?: string;
  picture?: string;
  nip05?: string;
  lud16?: string;          // Lightning Address
  lud06?: string;          // LNURL
  website?: string;
  banner?: string;
}

export interface NostrEvent {
  id: string;
  pubkey: string;
  created_at: number;
  kind: number;
  tags: string[][];
  content: string;
  sig: string;
}

// ─── Key Utilities ────────────────────────────────────────────────────────────

/**
 * Validate a hex pubkey (64 hex chars).
 */
export function isValidPubkey(pubkey: string): boolean {
  return /^[0-9a-f]{64}$/i.test(pubkey);
}

/**
 * Validate an nsec string (basic check — bech32 "nsec1..." prefix).
 */
export function isValidNsec(nsec: string): boolean {
  return nsec.startsWith("nsec1") && nsec.length === 63;
}

/**
 * Validate an npub string.
 */
export function isValidNpub(npub: string): boolean {
  return npub.startsWith("npub1") && npub.length === 63;
}

// ─── NIP-07 (Browser Extension) ──────────────────────────────────────────────

/**
 * Check if a NIP-07 browser extension (e.g. Alby, nos2x) is available.
 */
export function hasNip07Extension(): boolean {
  return typeof window !== "undefined" && "nostr" in window;
}

/**
 * Get the current user's pubkey via NIP-07 extension.
 */
export async function getNip07Pubkey(): Promise<string> {
  if (!hasNip07Extension()) throw new Error("No NIP-07 extension available");
  // @ts-ignore — window.nostr is injected by extension
  return await window.nostr.getPublicKey();
}

/**
 * Sign an event via NIP-07 extension.
 */
export async function signEventNip07(
  event: Omit<NostrEvent, "id" | "sig">
): Promise<NostrEvent> {
  if (!hasNip07Extension()) throw new Error("No NIP-07 extension available");
  // @ts-ignore
  return await window.nostr.signEvent(event);
}

// ─── Event Helpers ────────────────────────────────────────────────────────────

/**
 * Build a kind-0 (profile metadata) event content payload.
 */
export function buildProfileContent(profile: Omit<NostrProfile, "pubkey">): string {
  return JSON.stringify({
    name: profile.name,
    display_name: profile.displayName,
    about: profile.about,
    picture: profile.picture,
    nip05: profile.nip05,
    lud16: profile.lud16,
    lud06: profile.lud06,
    website: profile.website,
    banner: profile.banner,
  });
}

/**
 * Parse a kind-0 event into a NostrProfile.
 */
export function parseProfileEvent(event: NostrEvent): NostrProfile {
  const content = JSON.parse(event.content);
  return {
    pubkey: event.pubkey,
    name: content.name,
    displayName: content.display_name ?? content.displayName,
    about: content.about,
    picture: content.picture,
    nip05: content.nip05,
    lud16: content.lud16,
    lud06: content.lud06,
    website: content.website,
    banner: content.banner,
  };
}

/**
 * Extract a Lightning Address from a Nostr profile (lud16 first, then lud06 LNURL decode).
 */
export function getLightningAddressFromProfile(profile: NostrProfile): string | null {
  if (profile.lud16) return profile.lud16;
  // lud06 is a bech32 LNURL — would need full decode; return null for now
  return null;
}

/**
 * Build a NIP-57 zap request tags array.
 */
export function buildZapRequestTags(params: {
  recipientPubkey: string;
  eventId?: string;
  relays: string[];
  amount: number;            // msats
  lnurl?: string;
  comment?: string;
}): string[][] {
  const tags: string[][] = [
    ["p", params.recipientPubkey],
    ["amount", params.amount.toString()],
    ["relays", ...params.relays],
  ];
  if (params.eventId) tags.push(["e", params.eventId]);
  if (params.lnurl) tags.push(["lnurl", params.lnurl]);
  return tags;
}

// ─── Relay Utilities ──────────────────────────────────────────────────────────

/**
 * Normalize a relay URL (add wss:// if missing, trim trailing slash).
 */
export function normalizeRelayUrl(url: string): string {
  let normalized = url.trim().replace(/\/$/, "");
  if (!normalized.startsWith("ws://") && !normalized.startsWith("wss://")) {
    normalized = `wss://${normalized}`;
  }
  return normalized;
}

/**
 * Common default relays for the V4V / Podcasting 2.0 ecosystem.
 */
export const DEFAULT_RELAYS: string[] = [
  "wss://relay.damus.io",
  "wss://nos.lol",
  "wss://relay.nostr.band",
  "wss://nostr.mom",
  "wss://relay.primal.net",
];
