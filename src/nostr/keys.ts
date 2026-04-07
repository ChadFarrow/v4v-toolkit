/**
 * Nostr key management helpers
 * Used in MSP 2.0 (XChaCha20Poly1305 wrapping), BoostBot, podtardstr
 */

export interface NostrKeypair {
  nsec: string;
  npub: string;
  privkeyHex: string;
  pubkeyHex: string;
}

/** Extract pubkey hex from an npub (bech32) */
export function npubToHex(npub: string): string {
  // Requires a bech32 library — placeholder for nostr-tools integration
  throw new Error('Requires nostr-tools: nip19.decode(npub)');
}

/** NIP-07 window.nostr type definition */
export interface NIP07Provider {
  getPublicKey(): Promise<string>;
  signEvent(event: UnsignedNostrEvent): Promise<NostrEvent>;
  getRelays?(): Promise<Record<string, { read: boolean; write: boolean }>>;
  nip04?: {
    encrypt(pubkey: string, plaintext: string): Promise<string>;
    decrypt(pubkey: string, ciphertext: string): Promise<string>;
  };
}

/** Get the NIP-07 provider from window, if available */
export function getNIP07Provider(): NIP07Provider | null {
  if (typeof window === 'undefined') return null;
  return (window as Window & { nostr?: NIP07Provider }).nostr ?? null;
}

export interface UnsignedNostrEvent {
  kind: number;
  created_at: number;
  tags: string[][];
  content: string;
  pubkey: string;
}

export interface NostrEvent extends UnsignedNostrEvent {
  id: string;
  sig: string;
}

/** Create a base unsigned event shell */
export function createEventShell(
  pubkey: string,
  kind: number,
  content: string,
  tags: string[][] = []
): UnsignedNostrEvent {
  return {
    kind,
    pubkey,
    content,
    tags,
    created_at: Math.floor(Date.now() / 1000),
  };
}
