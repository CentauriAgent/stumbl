import { useNostr } from '@nostrify/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import type { NostrEvent } from '@nostrify/nostrify';
import { useLocalStorage } from './useLocalStorage';

const CATEGORIES = [
  'technology', 'art', 'music', 'science', 'bitcoin', 'nostr', 'photography',
  'programming', 'design', 'travel', 'food', 'gaming', 'books', 'nature',
  'film', 'history', 'philosophy', 'humor', 'news', 'sports',
];

interface StumbleState {
  current: NostrEvent | null;
  stumbleCount: number;
  pool: NostrEvent[];
}

export function useStumble() {
  const { nostr } = useNostr();
  const queryClient = useQueryClient();
  const [interests] = useLocalStorage<string[]>('stumbl:interests', []);
  const [stumbleCount, setStumbleCount] = useLocalStorage<number>('stumbl:count', 0);
  const [history, setHistory] = useLocalStorage<string[]>('stumbl:history', []);
  const [currentEvent, setCurrentEvent] = useState<NostrEvent | null>(null);
  const [isStumbling, setIsStumbling] = useState(false);
  const [stumbleKey, setStumbleKey] = useState(0);

  // Fetch a pool of events to stumble through
  const { data: pool } = useQuery({
    queryKey: ['stumble-pool', interests, stumbleKey],
    queryFn: async () => {
      const filters: Array<Record<string, unknown>> = [];

      // Get link-sharing posts (posts with URLs)
      const now = Math.floor(Date.now() / 1000);
      const dayAgo = now - 86400 * 7; // Last 7 days

      if (interests.length > 0) {
        // Query posts matching interests
        filters.push({
          kinds: [1],
          '#t': interests.slice(0, 5),
          since: dayAgo,
          limit: 80,
        });
      }

      // Also get general popular notes
      filters.push({
        kinds: [1],
        since: dayAgo,
        limit: 80,
      });

      const events = await nostr.query(
        filters as Parameters<typeof nostr.query>[0],
        { signal: AbortSignal.timeout(8000) },
      );

      // Filter to only interesting content (has URLs, or has hashtags, or is substantial)
      const interesting = events.filter((e) => {
        // Skip very short posts
        if (e.content.length < 50) return false;
        // Skip if already in history
        if (history.includes(e.id)) return false;
        // Prefer posts with links or images
        const hasLink = /https?:\/\/[^\s]+/.test(e.content);
        const hasImage = /\.(jpg|jpeg|png|gif|webp)/i.test(e.content);
        const hasTags = e.tags.some(([t]) => t === 't');
        return hasLink || hasImage || hasTags || e.content.length > 120;
      });

      // Shuffle
      return interesting.sort(() => Math.random() - 0.5);
    },
    staleTime: 30000,
  });

  const stumble = useCallback(() => {
    if (!pool || pool.length === 0) {
      // Refresh pool
      setStumbleKey((k) => k + 1);
      return;
    }

    setIsStumbling(true);

    // Slight delay for the animation feel
    setTimeout(() => {
      const nextEvent = pool[Math.floor(Math.random() * pool.length)];
      if (nextEvent) {
        setCurrentEvent(nextEvent);
        setStumbleCount((c) => c + 1);
        setHistory((h) => {
          const updated = [nextEvent.id, ...h].slice(0, 200);
          return updated;
        });
      }
      setIsStumbling(false);
    }, 300);
  }, [pool, setStumbleCount, setHistory]);

  const refreshPool = useCallback(() => {
    setStumbleKey((k) => k + 1);
    queryClient.invalidateQueries({ queryKey: ['stumble-pool'] });
  }, [queryClient]);

  return {
    currentEvent,
    stumble,
    stumbleCount,
    isStumbling,
    poolSize: pool?.length ?? 0,
    refreshPool,
    isLoading: !pool,
  };
}

export { CATEGORIES };
