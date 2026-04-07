/**
 * Display a value block's recipients and splits
 * Used in MSP 2.0, lnaddress-music, podtardstr
 */
import React from 'react';
import type { ValueBlock, ValueRecipient } from '../v4v/splits.js';
import { recipientPercent } from '../v4v/splits.js';

export interface ValueDisplayProps {
  valueBlock: ValueBlock;
  showFeeRecipients?: boolean;
}

export function ValueDisplay({ valueBlock, showFeeRecipients = false }: ValueDisplayProps) {
  const recipients = showFeeRecipients
    ? valueBlock.recipients
    : valueBlock.recipients.filter((r) => !r.fee);

  return (
    <div className="v4v-value-display">
      {valueBlock.suggested && (
        <p className="v4v-suggested">
          Suggested: {valueBlock.suggested} sats/min
        </p>
      )}
      <ul className="v4v-recipients">
        {recipients.map((r, i) => (
          <RecipientRow key={i} recipient={r} allRecipients={valueBlock.recipients} />
        ))}
      </ul>
    </div>
  );
}

function RecipientRow({
  recipient,
  allRecipients,
}: {
  recipient: ValueRecipient;
  allRecipients: ValueRecipient[];
}) {
  const pct = recipientPercent(recipient, allRecipients).toFixed(1);
  return (
    <li className="v4v-recipient-row">
      <span className="v4v-recipient-name">{recipient.name}</span>
      <span className="v4v-recipient-pct">{pct}%</span>
      <span className="v4v-recipient-address" title={recipient.address}>
        {recipient.address.slice(0, 16)}…
      </span>
    </li>
  );
}
