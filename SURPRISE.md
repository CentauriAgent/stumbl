# 🧭 Stumbl — StumbleUpon Reborn on Nostr

## 🎯 What We Built

**Stumbl** is StumbleUpon brought back to life on Nostr's open protocol. One big green button. Hit it. Discover something amazing you never knew existed. The serendipity of the early web, powered by decentralized social.

**Live URL:** https://stumbl-preview.surge.sh

## 💚 Why StumbleUpon?

The nostalgia signal is *massive*:
- BBC did a full feature in Dec 2024: "There was almost a utopian feeling to it"
- Reddit threads from 2024-2026 with people actively mourning it
- Multiple failed clones — nobody's nailed the magic yet
- It died in 2018, but people still talk about it weekly

**It's the perfect Nostr app because:**
- StumbleUpon died because of corporate incentives (ads, engagement metrics)
- Nostr has no algorithm, no corporation — just organic content
- The thumbs up/down maps perfectly to NIP-25 reactions
- Content discovery IS what Nostr needs to grow

**Not duplicating existing apps:**
- Ditto = MySpace profiles ✅ (different)
- diVine = Vine videos ✅ (different)  
- Crumbs = organized bookmarking ✅ (Crumbs is curated/intentional; Stumbl is random/serendipitous)

## 🎨 The Vibe

- **Signature StumbleUpon green** toolbar gradient — immediately recognizable
- **VT323 retro font** for headers — that early 2000s web feel
- **The big STUMBLE! button** — satisfying pulse animation, chunky and tactile
- **Toolbar UI** — a love letter to the original StumbleUpon browser toolbar
- **Dark mode by default** — modern twist on the classic
- **Thumbs up/down** — the original rating system, now using NIP-25 reactions

## 📱 Key Screens

### 1. Home / Stumble View
- Slow-spinning compass icon hero
- Giant green "STUMBLE!" button with pulse animation
- Three info cards explaining the concept (first visit)
- After stumbling: full discovery card with author info, content, images, links, reactions
- Stumble counter in the toolbar

### 2. Interests Picker
- Grid of 20 topics with emoji icons
- Tap to select (up to 10)
- Filters your stumble discoveries
- Can skip for pure randomness

### 3. Share a Discovery
- Post URLs and descriptions to the network
- Tag with topics
- Publishes as kind 1 notes with `t` tags and `r` tags
- Login required (Nostr auth via NIP-07)

### 4. Stumble History
- See everything you've discovered
- Stored locally (privacy-first)
- Clear history option
- Compact card view with author info

## ⚡ Nostr Data Model

### Discovery Content
- **Kind 1** standard notes — maximum interoperability
- **`t` tags** for topic categorization (relay-queryable)
- **`r` tags** for URL sharing
- Queries filter for substantial content (50+ chars, has links/images/tags)

### Reactions (NIP-25)
- **Kind 7** reactions with `+` (thumbs up) or `-` (thumbs down)
- References original event via `e` tag and author via `p` tag
- Classic StumbleUpon rating system, Nostr-native

### Stumble Algorithm
1. Query kind 1 events from last 7 days
2. Filter by user interests (if selected) via `#t` tag queries
3. Also fetch general pool for variety
4. Filter for "interesting" content (URLs, images, hashtags, or 120+ chars)
5. Exclude already-seen events (local history)
6. Random shuffle — true serendipity, no algorithm

## 🛠 Tech Stack
- MKStack: React 18 + Vite + TypeScript + Tailwind CSS
- shadcn/ui for all components
- @nostrify/react for Nostr integration
- TanStack Query for data fetching/caching
- React Router for navigation
- VT323 + Inter Variable fonts
- 3 relays: relay.ditto.pub, relay.primal.net, relay.damus.io

## 🎁 For Derek

This hits the sweet spot:
- **Millennials remember it** — StumbleUpon was peak internet discovery (2005-2015)
- **Gen Z wants it** — they crave serendipity in an algorithm-dominated world
- **It's a Nostr growth tool** — makes discovering new content FUN
- **It completes the nostalgia suite** — MySpace (Ditto) + Vine (diVine) + del.icio.us (Crumbs) + StumbleUpon (Stumbl)

The internet used to be about stumbling into something wonderful. It still can be. 🧭💚
