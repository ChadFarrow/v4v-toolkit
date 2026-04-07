/**
 * Reusable Boost/V4V payment button component
 * Used in podtardstr, lnaddress-music, stablekraft
 */
import React, { useState } from 'react';

export interface BoostButtonProps {
  onBoost: (amountSats: number, message?: string) => Promise<void>;
  defaultAmount?: number;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function BoostButton({
  onBoost,
  defaultAmount = 100,
  label = '⚡ Boost',
  disabled = false,
  className = '',
}: BoostButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      await onBoost(defaultAmount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`v4v-boost-button ${className}`}>
      <button onClick={handleClick} disabled={disabled || loading}>
        {loading ? '⏳ Sending...' : label}
      </button>
      {error && <span className="v4v-boost-error">{error}</span>}
    </div>
  );
}
