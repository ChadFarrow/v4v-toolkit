/**
 * Lightning Address helpers (user@domain.com → LNURL → invoice)
 * Used across NWC demo, lnaddress-music, V4V split resolution
 */

export interface LNURLPayResponse {
  callback: string;
  maxSendable: number;
  minSendable: number;
  metadata: string;
  tag: 'payRequest';
  commentAllowed?: number;
}

export interface LNURLInvoiceResponse {
  pr: string; // BOLT11 invoice
  routes: unknown[];
}

/** Resolve a Lightning Address to its LNURL-pay endpoint */
export async function resolveLightningAddress(address: string): Promise<LNURLPayResponse> {
  const [user, domain] = address.split('@');
  if (!user || !domain) throw new Error(`Invalid Lightning Address: ${address}`);
  const url = `https://${domain}/.well-known/lnurlp/${user}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to resolve ${address}: ${res.status}`);
  return res.json();
}

/** Fetch a BOLT11 invoice from a resolved LNURL-pay endpoint */
export async function fetchInvoice(
  lnurlPayResponse: LNURLPayResponse,
  amountMsats: number,
  comment?: string
): Promise<string> {
  const params = new URLSearchParams({ amount: String(amountMsats) });
  if (comment && lnurlPayResponse.commentAllowed) {
    params.set('comment', comment.slice(0, lnurlPayResponse.commentAllowed));
  }
  const res = await fetch(`${lnurlPayResponse.callback}?${params}`);
  if (!res.ok) throw new Error(`Invoice fetch failed: ${res.status}`);
  const data: LNURLInvoiceResponse = await res.json();
  return data.pr;
}

/** Validate a Lightning Address format */
export function isValidLightningAddress(address: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address);
}
