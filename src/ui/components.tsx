import React, { useState } from "react";
import type { ValueRecipient } from "../v4v/splits.js";
import { formatSats } from "../lightning/nwc.js";

// ─── BoostButton ──────────────────────────────────────────────────────────────

export interface BoostButtonProps {
  label?: string;
  defaultSats?: number;
  presets?: number[];
  onBoost: (sats: number, message?: string) => Promise<void>;
  disabled?: boolean;
  className?: string;
}

/**
 * A reusable boost button with sat amount selector and optional message.
 * Bring your own styles via className or override inline styles.
 */
export function BoostButton({
  label = "⚡ Boost",
  defaultSats = 1000,
  presets = [100, 500, 1000, 5000, 10000],
  onBoost,
  disabled = false,
  className = "",
}: BoostButtonProps) {
  const [sats, setSats] = useState(defaultSats);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleBoost = async () => {
    setLoading(true);
    try {
      await onBoost(sats, message || undefined);
      setOpen(false);
      setMessage("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`v4v-boost-button ${className}`} style={{ display: "inline-block" }}>
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={disabled || loading}
        style={{
          background: "#ff9500",
          color: "#000",
          border: "none",
          borderRadius: "6px",
          padding: "8px 16px",
          fontWeight: "bold",
          cursor: "pointer",
        }}
      >
        {loading ? "Sending…" : label}
      </button>

      {open && (
        <div
          style={{
            marginTop: "8px",
            padding: "12px",
            border: "1px solid #333",
            borderRadius: "8px",
            background: "#1a1a1a",
            color: "#fff",
            minWidth: "220px",
          }}
        >
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "8px" }}>
            {presets.map((p) => (
              <button
                key={p}
                onClick={() => setSats(p)}
                style={{
                  padding: "4px 10px",
                  borderRadius: "4px",
                  border: sats === p ? "2px solid #ff9500" : "1px solid #555",
                  background: sats === p ? "#ff950022" : "transparent",
                  color: "#fff",
                  cursor: "pointer",
                  fontSize: "12px",
                }}
              >
                {p.toLocaleString()}
              </button>
            ))}
          </div>
          <input
            type="number"
            value={sats}
            onChange={(e) => setSats(Math.max(1, parseInt(e.target.value) || 1))}
            style={{
              width: "100%",
              padding: "6px",
              borderRadius: "4px",
              border: "1px solid #555",
              background: "#111",
              color: "#fff",
              marginBottom: "8px",
              boxSizing: "border-box",
            }}
          />
          <input
            type="text"
            placeholder="Message (optional)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            style={{
              width: "100%",
              padding: "6px",
              borderRadius: "4px",
              border: "1px solid #555",
              background: "#111",
              color: "#fff",
              marginBottom: "8px",
              boxSizing: "border-box",
            }}
          />
          <button
            onClick={handleBoost}
            disabled={loading}
            style={{
              width: "100%",
              padding: "8px",
              background: "#ff9500",
              color: "#000",
              border: "none",
              borderRadius: "4px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            {loading ? "Sending…" : `Send ${formatSats(sats)}`}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── ValueTagDisplay ──────────────────────────────────────────────────────────

export interface ValueTagDisplayProps {
  recipients: ValueRecipient[];
  className?: string;
}

/**
 * Renders a list of value tag recipients with their split percentages.
 */
export function ValueTagDisplay({ recipients, className = "" }: ValueTagDisplayProps) {
  const totalSplit = recipients.reduce((s, r) => s + r.split, 0);

  return (
    <div className={`v4v-value-tag ${className}`}>
      {recipients.map((r, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "4px 0",
            borderBottom: "1px solid #333",
            fontSize: "13px",
          }}
        >
          <span style={{ color: r.fee ? "#888" : "#fff" }}>
            {r.name || r.address.slice(0, 16) + "…"}
            {r.fee && <span style={{ color: "#666", marginLeft: 4 }}>(fee)</span>}
          </span>
          <span style={{ color: "#ff9500", fontWeight: "bold" }}>
            {((r.split / totalSplit) * 100).toFixed(1)}%
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── SatsDisplay ─────────────────────────────────────────────────────────────

export interface SatsDisplayProps {
  sats: number;
  showIcon?: boolean;
  className?: string;
}

/** Simple sat amount display with optional ⚡ icon. */
export function SatsDisplay({ sats, showIcon = true, className = "" }: SatsDisplayProps) {
  return (
    <span className={`v4v-sats-display ${className}`} style={{ color: "#ff9500" }}>
      {showIcon && "⚡ "}
      {formatSats(sats)}
    </span>
  );
}
