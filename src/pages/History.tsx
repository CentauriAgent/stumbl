import { useSeoMeta } from '@unhead/react';
import { Clock, Trash2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { StumblToolbar } from '@/components/StumblToolbar';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import type { NostrEvent } from '@nostrify/nostrify';

function HistoryItem({ event }: { event: NostrEvent }) {
  const author = useAuthor(event.pubkey);
  const metadata = author.data?.metadata;
  const displayName = metadata?.name || metadata?.display_name || genUserName(event.pubkey);

  const tags = event.tags
    .filter(([t]) => t === 't')
    .map(([, val]) => val)
    .filter(Boolean);

  const urls = event.content.match(/https?:\/\/[^\s]+/g) || [];

  const timeAgo = (() => {
    const seconds = Math.floor(Date.now() / 1000) - event.created_at;
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  })();

  // Truncate content
  const preview = event.content.length > 200
    ? event.content.slice(0, 200) + '...'
    : event.content;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={metadata?.picture} alt={displayName} />
            <AvatarFallback className="bg-primary/10 text-primary font-retro text-sm">
              {displayName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{displayName}</p>
            <p className="text-xs text-muted-foreground">{timeAgo}</p>
          </div>
          {tags.length > 0 && (
            <div className="flex gap-1">
              {tags.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs font-retro">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <p className="text-sm text-muted-foreground whitespace-pre-wrap break-words">
          {preview}
        </p>
        {urls.length > 0 && (
          <a
            href={urls[0]}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <ExternalLink className="w-3 h-3" />
            {urls[0]?.replace(/^https?:\/\/(www\.)?/, '').slice(0, 40)}
          </a>
        )}
      </CardContent>
    </Card>
  );
}

const History = () => {
  useSeoMeta({
    title: 'Stumble History — Stumbl',
    description: 'See everything you\'ve discovered while stumbling through Nostr.',
  });

  const [historyIds, setHistoryIds] = useLocalStorage<string[]>('stumbl:history', []);
  const [stumbleCount] = useLocalStorage<number>('stumbl:count', 0);
  const { nostr } = useNostr();

  // Fetch events by their IDs
  const { data: events, isLoading } = useQuery({
    queryKey: ['history-events', historyIds.slice(0, 50)],
    queryFn: async () => {
      if (historyIds.length === 0) return [];

      const ids = historyIds.slice(0, 50);
      const fetchedEvents = await nostr.query(
        [{ ids, limit: 50 }],
        { signal: AbortSignal.timeout(8000) },
      );

      // Sort by history order
      const eventMap = new Map(fetchedEvents.map((e) => [e.id, e]));
      return ids
        .map((id) => eventMap.get(id))
        .filter((e): e is NostrEvent => e !== undefined);
    },
    enabled: historyIds.length > 0,
    staleTime: 60000,
  });

  return (
    <div className="min-h-screen bg-background">
      <StumblToolbar stumbleCount={stumbleCount} />

      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="space-y-1">
            <h1 className="font-retro text-4xl flex items-center gap-2">
              <Clock className="w-8 h-8 text-primary" />
              Your Discoveries
            </h1>
            <p className="text-sm text-muted-foreground">
              {historyIds.length} thing{historyIds.length !== 1 ? 's' : ''} stumbled upon
            </p>
          </div>
          {historyIds.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setHistoryIds([])}
              className="gap-1.5 text-destructive hover:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </Button>
          )}
        </div>

        {historyIds.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <Clock className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">
                No discoveries yet. Hit that Stumble button!
              </p>
            </CardContent>
          </Card>
        ) : isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {events?.map((event) => (
              <HistoryItem key={event.id} event={event} />
            ))}
            {historyIds.length > 50 && (
              <p className="text-center text-xs text-muted-foreground mt-4">
                Showing last 50 of {historyIds.length} discoveries
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default History;
