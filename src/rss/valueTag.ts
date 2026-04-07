/**
 * podcast:value tag parsing
 * Used in lnaddress-music, stophammer, MSP 2.0, bowl-after-bowl
 */

import type { ValueBlock, ValueRecipient } from '../v4v/splits.js';

/** Raw XML attribute shape from a parsed RSS feed */
export interface RawValueTag {
  type?: string;
  method?: string;
  suggested?: string;
  recipients?: RawValueRecipient[];
}

export interface RawValueRecipient {
  name?: string;
  type?: string;
  address?: string;
  customKey?: string;
  customValue?: string;
  split?: string;
  fee?: string;
}

/** Parse a raw podcast:value tag into a typed ValueBlock */
export function parseValueTag(raw: RawValueTag): ValueBlock | null {
  if (!raw.type || !raw.method) return null;
  const recipients: ValueRecipient[] = (raw.recipients ?? []).map((r) => ({
    name: r.name ?? 'Unknown',
    type: (r.type as ValueRecipient['type']) ?? 'node',
    address: r.address ?? '',
    customKey: r.customKey,
    customValue: r.customValue,
    split: parseInt(r.split ?? '1', 10),
    fee: r.fee === 'true',
  }));
  return {
    type: 'lightning',
    method: raw.method as ValueBlock['method'],
    suggested: raw.suggested ? parseFloat(raw.suggested) : undefined,
    recipients,
  };
}

/** Check if a feed has a valid value block */
export function hasValueBlock(valueBlock?: ValueBlock | null): boolean {
  return !!(valueBlock && valueBlock.recipients.length > 0);
}
