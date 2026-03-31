import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import { useNostrPublish } from './useNostrPublish';
import { useCurrentUser } from './useCurrentUser';
import type { NostrEvent } from '@nostrify/nostrify';

export function useReaction(eventId: string | undefined) {
  const { nostr } = useNostr();
  const { user } = useCurrentUser();
  const { mutateAsync: publishEvent } = useNostrPublish();

  const { data: reactions } = useQuery({
    queryKey: ['reactions', eventId],
    queryFn: async () => {
      if (!eventId) return { likes: 0, dislikes: 0, userReaction: null };

      const events = await nostr.query(
        [{ kinds: [7], '#e': [eventId], limit: 50 }],
        { signal: AbortSignal.timeout(5000) },
      );

      const likes = events.filter((e) => e.content === '+' || e.content === '👍' || e.content === '🤙').length;
      const dislikes = events.filter((e) => e.content === '-' || e.content === '👎').length;

      let userReaction: string | null = null;
      if (user) {
        const userEvent = events.find((e) => e.pubkey === user.pubkey);
        if (userEvent) {
          userReaction = userEvent.content === '-' || userEvent.content === '👎' ? 'dislike' : 'like';
        }
      }

      return { likes, dislikes, userReaction };
    },
    enabled: !!eventId,
    staleTime: 30000,
  });

  const react = async (event: NostrEvent, type: 'like' | 'dislike') => {
    if (!user) return;

    const content = type === 'like' ? '+' : '-';

    await publishEvent({
      kind: 7,
      content,
      tags: [
        ['e', event.id],
        ['p', event.pubkey],
      ],
      created_at: Math.floor(Date.now() / 1000),
    });
  };

  return {
    likes: reactions?.likes ?? 0,
    dislikes: reactions?.dislikes ?? 0,
    userReaction: reactions?.userReaction ?? null,
    react,
  };
}
