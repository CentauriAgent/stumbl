import { useMemo } from 'react';
import type { NostrEvent } from '@nostrify/nostrify';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ThumbsUp, ThumbsDown, ExternalLink, Share2 } from 'lucide-react';
import { useAuthor } from '@/hooks/useAuthor';
import { useReaction } from '@/hooks/useReaction';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { NoteContent } from '@/components/NoteContent';
import { genUserName } from '@/lib/genUserName';
import { cn } from '@/lib/utils';

interface DiscoveryCardProps {
  event: NostrEvent;
  className?: string;
}

export function DiscoveryCard({ event, className }: DiscoveryCardProps) {
  const author = useAuthor(event.pubkey);
  const metadata = author.data?.metadata;
  const displayName = metadata?.name || metadata?.display_name || genUserName(event.pubkey);
  const { user } = useCurrentUser();
  const { likes, dislikes, userReaction, react } = useReaction(event.id);

  // Extract URLs and images from content
  const { urls, images } = useMemo(() => {
    const urlRegex = /https?:\/\/[^\s]+/g;
    const matches = event.content.match(urlRegex) || [];
    const imgs = matches.filter((u) =>
      /\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(u)
    );
    const nonImgUrls = matches.filter((u) =>
      !/\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(u)
    );
    return { urls: nonImgUrls, images: imgs };
  }, [event.content]);

  // Extract tags
  const tags = useMemo(() => {
    return event.tags
      .filter(([t]) => t === 't')
      .map(([, val]) => val)
      .filter(Boolean);
  }, [event.tags]);

  const timeAgo = useMemo(() => {
    const seconds = Math.floor(Date.now() / 1000) - event.created_at;
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }, [event.created_at]);

  return (
    <Card className={cn(
      'animate-slide-up border-2 border-primary/20 shadow-xl overflow-hidden max-w-2xl mx-auto',
      className
    )}>
      {/* Image preview */}
      {images.length > 0 && (
        <div className="relative w-full max-h-80 overflow-hidden bg-muted">
          <img
            src={images[0]}
            alt="Discovery"
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        </div>
      )}

      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 ring-2 ring-primary/20">
            <AvatarImage src={metadata?.picture} alt={displayName} />
            <AvatarFallback className="bg-primary/10 text-primary font-retro text-lg">
              {displayName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate">{displayName}</p>
            <p className="text-xs text-muted-foreground">{timeAgo}</p>
          </div>
          {tags.length > 0 && (
            <div className="flex gap-1 flex-wrap justify-end">
              {tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs font-retro">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
          <NoteContent event={event} />
        </div>

        {/* Link preview */}
        {urls.length > 0 && (
          <div className="mt-3 space-y-2">
            {urls.slice(0, 2).map((url) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-sm group"
              >
                <ExternalLink className="w-4 h-4 text-primary shrink-0" />
                <span className="truncate text-muted-foreground group-hover:text-foreground transition-colors">
                  {url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60)}
                </span>
              </a>
            ))}
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-0 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant={userReaction === 'like' ? 'default' : 'outline'}
            size="sm"
            onClick={() => react(event, 'like')}
            disabled={!user}
            className={cn(
              'gap-1.5 rounded-full',
              userReaction === 'like' && 'bg-primary text-primary-foreground'
            )}
          >
            <ThumbsUp className="w-4 h-4" />
            <span className="font-retro text-base">{likes}</span>
          </Button>
          <Button
            variant={userReaction === 'dislike' ? 'destructive' : 'outline'}
            size="sm"
            onClick={() => react(event, 'dislike')}
            disabled={!user}
            className="gap-1.5 rounded-full"
          >
            <ThumbsDown className="w-4 h-4" />
            <span className="font-retro text-base">{dislikes}</span>
          </Button>
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground"
          onClick={() => {
            const noteUrl = `https://njump.me/${event.id}`;
            navigator.clipboard?.writeText(noteUrl);
          }}
        >
          <Share2 className="w-4 h-4" />
          <span className="text-xs">Share</span>
        </Button>
      </CardFooter>
    </Card>
  );
}
