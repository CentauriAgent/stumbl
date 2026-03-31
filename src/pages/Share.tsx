import { useState } from 'react';
import { useSeoMeta } from '@unhead/react';
import { Share2, Link2, Tag, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StumblToolbar } from '@/components/StumblToolbar';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useNostrPublish } from '@/hooks/useNostrPublish';
import { useToast } from '@/hooks/useToast';
import { CATEGORIES } from '@/hooks/useStumble';
import { cn } from '@/lib/utils';

const Share = () => {
  useSeoMeta({
    title: 'Share a Discovery — Stumbl',
    description: 'Share interesting links and content for others to discover on Nostr.',
  });

  const [stumbleCount] = useLocalStorage<number>('stumbl:count', 0);
  const { user } = useCurrentUser();
  const { mutateAsync: publishEvent, isPending } = useNostrPublish();
  const { toast } = useToast();

  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : prev.length < 5
          ? [...prev, tag]
          : prev
    );
  };

  const handleSubmit = async () => {
    if (!user) {
      toast({ title: 'Log in first', description: 'You need a Nostr account to share.', variant: 'destructive' });
      return;
    }
    if (!url && !description) {
      toast({ title: 'Add something', description: 'Share a URL, a thought, or both!', variant: 'destructive' });
      return;
    }

    const content = url
      ? description ? `${description}\n\n${url}` : url
      : description;

    const tags: string[][] = [];

    // Add topic tags
    selectedTags.forEach((tag) => {
      tags.push(['t', tag]);
    });

    // Add URL as r tag
    if (url) {
      tags.push(['r', url]);
    }

    try {
      await publishEvent({
        kind: 1,
        content,
        tags,
        created_at: Math.floor(Date.now() / 1000),
      });

      toast({ title: '🎉 Shared!', description: 'Your discovery is now live on Nostr.' });
      setUrl('');
      setDescription('');
      setSelectedTags([]);
    } catch {
      toast({ title: 'Error', description: 'Failed to publish. Try again.', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <StumblToolbar stumbleCount={stumbleCount} />

      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-8 space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
            <Share2 className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-retro text-4xl">Share a Discovery</h1>
          <p className="text-muted-foreground">
            Found something amazing? Share it with the Stumbl network.
          </p>
        </div>

        {!user ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                Log in with your Nostr account to share discoveries.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="font-retro text-2xl flex items-center gap-2">
                <Send className="w-5 h-5 text-primary" />
                New Discovery
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* URL Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-1.5">
                  <Link2 className="w-4 h-4" />
                  URL <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <Input
                  placeholder="https://..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  What makes this worth discovering?
                </label>
                <Textarea
                  placeholder="Tell people why this is interesting..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-1.5">
                  <Tag className="w-4 h-4" />
                  Topics <span className="text-muted-foreground font-normal">(up to 5)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
                    const isSelected = selectedTags.includes(cat);
                    return (
                      <Badge
                        key={cat}
                        variant={isSelected ? 'default' : 'outline'}
                        className={cn(
                          'cursor-pointer capitalize transition-all',
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:border-primary/50'
                        )}
                        onClick={() => toggleTag(cat)}
                      >
                        {cat}
                      </Badge>
                    );
                  })}
                </div>
              </div>

              {/* Submit */}
              <Button
                onClick={handleSubmit}
                disabled={isPending || (!url && !description)}
                className="w-full rounded-full font-retro text-lg py-6"
              >
                {isPending ? 'Sharing...' : 'Share Discovery'}
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default Share;
