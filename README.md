# v4v-toolkit

Shared TypeScript utilities for V4V, Lightning, Nostr, and Podcasting 2.0 apps.

## Installation

```bash
# From GitHub (no npm publish needed)
npm install github:chadfarrow/v4v-toolkit
```

## Modules

| Import path | What's in it |
|---|---|
| `v4v-toolkit` | All non-UI utilities |
| `v4v-toolkit/lightning` | NWC, Lightning Address, invoice helpers |
| `v4v-toolkit/nostr` | Key helpers, NIP-07, boost event builders |
| `v4v-toolkit/v4v` | Split math, recipient types |
| `v4v-toolkit/rss` | podcast:value parsing, Podcast Index API |
| `v4v-toolkit/ui` | React components (BoostButton, ValueDisplay) |

## Usage

```ts
import { calculateSplits, parseValueTag } from 'v4v-toolkit';
import { parseNWCConnectionString, formatSats } from 'v4v-toolkit/lightning';
import { BoostButton } from 'v4v-toolkit/ui';
```

## Building

```bash
npm install
npm run build
```
