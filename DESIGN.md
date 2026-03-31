# Stumbl — Serendipitous Discovery on Nostr

## Concept
StumbleUpon reborn on Nostr. One big button: **STUMBLE**. Hit it, get taken to a random interesting Nostr post, profile, or shared link. The joy of discovering things you didn't know you needed.

## Target Audience
- **Millennials** who remember StumbleUpon (2001-2018) and miss the serendipity
- **Gen Z** who crave authentic discovery vs algorithm-driven feeds
- Both groups are tired of algorithmic sameness

## Nostalgia Hook
StumbleUpon had a "utopian feeling" — BBC called it "pioneering the way we use the internet." People on Reddit still post about missing it (2024, 2026). The core magic: one button that takes you somewhere unexpected. No algorithm, no feed, just serendipity.

## Aesthetic/Vibe
- **Early 2000s web meets modern minimalism** — toolbar-inspired UI, chunky buttons
- **Color palette:** Forest green (#2E7D32 primary — StumbleUpon's signature green), warm cream backgrounds, toolbar gray accents
- **The iconic toolbar** — a persistent top bar reminiscent of the StumbleUpon browser toolbar
- **Big satisfying "Stumble!" button** with animation
- **Category chips** like the original interest selector
- **Thumbs up/down** for content (the original had this!)
- **Counter showing how many stumbles** you've done

## Nostr Data Model

### Shared Links (Kind 1) with tags
Users share interesting content (URLs, notes, thoughts) tagged with categories:
- Standard kind 1 notes with `t` tags for categories
- `r` tags for URLs being shared
- Filter for posts that have `r` tags (link shares) across Nostr

### Stumble Algorithm
1. Query recent kind 1 posts with `r` tags (link shares) from relays
2. Also query kind 1 posts with `t` tags matching user interests
3. Randomize selection — true serendipity
4. Show one at a time, full-screen focus

### Reactions (existing NIP-25)
- Kind 7 reactions: "+" (thumbs up) or "-" (thumbs down)
- This maps perfectly to StumbleUpon's thumbs up/down

### User Interests (stored locally)
- Selected categories stored in localStorage
- Used to weight stumble queries

## Pages/Views

1. **Home / Stumble View** — The main experience. Big STUMBLE button, current discovery displayed prominently
2. **Interests Picker** — Choose your topics (like StumbleUpon's interest selector)
3. **Share a Link** — Submit interesting URLs to the network
4. **Your Stumble History** — See what you've discovered (stored locally)
5. **Leaderboard** — Most-shared links, top discoverers

## UX Flow
1. First visit → Pick interests (or skip)
2. Hit STUMBLE → Full-screen card with discovered content
3. Thumbs up/down → React to it
4. Hit STUMBLE again → New discovery
5. Share your own finds → Post with categories

## Technical Implementation
- MKStack (React + Vite + Tailwind + shadcn/ui + Nostrify)
- useNostr() for all relay queries
- TanStack Query for caching discoveries
- localStorage for interests + history
- NIP-25 reactions for thumbs up/down
- Google Font: "VT323" for that retro toolbar vibe mixed with Inter for body
