/**
 * Nostr boost / zap formatting helpers
 * Used in BoostBot-Starter, Helipad-to-Nostr-BoostBot
 */

import type { UnsignedNostrEvent } from './keys.js';

export interface BoostData {
  app: string;
  name: string;
  message?: string;
  podcast?: string;
  episode?: string;
  feedGuid?: string;
  itemGuid?: string;
  timestamp?: number;
  action: 'boost' | 'stream' | 'auto';
  valueMsatTotal: number;
  senderKey?: string;
}

/** Format a boost into a human-readable Nostr note (kind 1) */
export function formatBoostNote(boost: BoostData): string {
  const sats = Math.floor(boost.valueMsatTotal / 1000);
  const lines: string[] = [];
  lines.push(`⚡ ${boost.name} boosted ${sats.toLocaleString()} sats`);
  if (boost.podcast) lines.push(`📻 ${boost.podcast}`);
  if (boost.episode) lines.push(`🎙️ ${boost.episode}`);
  if (boost.message) lines.push(`💬 "${boost.message}"`);
  lines.push(`via ${boost.app}`);
  return lines.join('\n');
}

/** Build a kind:1 Nostr event for a boost notification */
export function buildBoostEvent(
  pubkey: string,
  boost: BoostData
): UnsignedNostrEvent {
  const content = formatBoostNote(boost);
  const tags: string[][] = [];
  if (boost.feedGuid) tags.push(['i', `podcast:guid:${boost.feedGuid}`]);
  if (boost.itemGuid) tags.push(['i', `podcast:item:guid:${boost.itemGuid}`]);
  return {
    kind: 1,
    pubkey,
    content,
    tags,
    created_at: Math.floor(Date.now() / 1000),
  };
}
