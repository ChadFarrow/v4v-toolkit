/**
 * Value split math and recipient resolution
 * Used in NWC demo, stophammer, lnaddress-music, MSP 2.0
 */

export interface ValueRecipient {
  name: string;
  type: 'node' | 'wallet' | 'lnaddress';
  address: string;       // pubkey, lnaddress, or LNURL
  customKey?: string;
  customValue?: string;
  split: number;         // integer split weight
  fee?: boolean;         // true = app fee recipient
}

export interface ValueBlock {
  type: 'lightning';
  method: 'keysend' | 'lnaddress';
  suggested?: number;    // suggested sats per minute
  recipients: ValueRecipient[];
}

/** Calculate each recipient's share of a total amount (in msats) */
export function calculateSplits(
  recipients: ValueRecipient[],
  totalMsats: number
): Array<ValueRecipient & { amountMsats: number; amountSats: number }> {
  const totalSplits = recipients.reduce((sum, r) => sum + r.split, 0);
  return recipients.map((r) => {
    const amountMsats = Math.floor((r.split / totalSplits) * totalMsats);
    return { ...r, amountMsats, amountSats: Math.floor(amountMsats / 1000) };
  });
}

/** Filter out fee recipients for display purposes */
export function getPayableRecipients(recipients: ValueRecipient[]): ValueRecipient[] {
  return recipients.filter((r) => !r.fee);
}

/** Sum total split weights */
export function totalSplitWeight(recipients: ValueRecipient[]): number {
  return recipients.reduce((sum, r) => sum + r.split, 0);
}

/** Get a recipient's percentage of the total */
export function recipientPercent(recipient: ValueRecipient, recipients: ValueRecipient[]): number {
  const total = totalSplitWeight(recipients);
  return total > 0 ? (recipient.split / total) * 100 : 0;
}
