/**
 * NWC (Nostr Wallet Connect) helpers
 * Based on NIP-47 — used across NWC Monitor, lnaddress-music, MSP 2.0
 */

export interface NWCConfig {
  connectionString: string; // nostr+walletconnect://...
}

export interface NWCTransaction {
  type: 'incoming' | 'outgoing';
  invoice: string;
  description?: string;
  description_hash?: string;
  preimage?: string;
  payment_hash: string;
  amount: number; // msats
  fees_paid?: number;
  created_at: number;
  expires_at?: number;
  settled_at?: number;
  metadata?: Record<string, unknown>;
}

export interface NWCBalance {
  balance: number; // msats
}

/** Parse a nostr+walletconnect:// connection string */
export function parseNWCConnectionString(connectionString: string): {
  pubkey: string;
  relay: string;
  secret: string;
  lud16?: string;
} {
  const url = new URL(connectionString.replace('nostr+walletconnect://', 'https://'));
  const pubkey = url.hostname;
  const relay = url.searchParams.get('relay') ?? '';
  const secret = url.searchParams.get('secret') ?? '';
  const lud16 = url.searchParams.get('lud16') ?? undefined;
  return { pubkey, relay, secret, lud16 };
}

/** Format msats to a readable sats string */
export function msatsToSats(msats: number): number {
  return Math.floor(msats / 1000);
}

/** Format sats for display (e.g. 1,234 sats) */
export function formatSats(sats: number): string {
  return `${sats.toLocaleString()} sats`;
}

/** Check if a transaction is a failed/pending payment */
export function isFailedPayment(tx: NWCTransaction): boolean {
  return tx.type === 'outgoing' && !tx.settled_at && !tx.preimage;
}
