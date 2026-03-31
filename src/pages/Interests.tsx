import { useSeoMeta } from '@unhead/react';
import { Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StumblToolbar } from '@/components/StumblToolbar';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { CATEGORIES } from '@/hooks/useStumble';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/useToast';

const CATEGORY_EMOJIS: Record<string, string> = {
  technology: '💻',
  art: '🎨',
  music: '🎵',
  science: '🔬',
  bitcoin: '₿',
  nostr: '🟣',
  photography: '📷',
  programming: '⌨️',
  design: '✏️',
  travel: '✈️',
  food: '🍕',
  gaming: '🎮',
  books: '📚',
  nature: '🌿',
  film: '🎬',
  history: '📜',
  philosophy: '🤔',
  humor: '😂',
  news: '📰',
  sports: '⚽',
};

const Interests = () => {
  useSeoMeta({
    title: 'Pick Your Interests — Stumbl',
    description: 'Choose topics you love to get better stumble discoveries.',
  });

  const [interests, setInterests] = useLocalStorage<string[]>('stumbl:interests', []);
  const [stumbleCount] = useLocalStorage<number>('stumbl:count', 0);
  const navigate = useNavigate();
  const { toast } = useToast();

  const toggleInterest = (category: string) => {
    setInterests((prev) => {
      if (prev.includes(category)) {
        return prev.filter((c) => c !== category);
      }
      if (prev.length >= 10) {
        toast({
          title: 'Max 10 interests',
          description: 'Remove one before adding another.',
          variant: 'destructive',
        });
        return prev;
      }
      return [...prev, category];
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <StumblToolbar stumbleCount={stumbleCount} />

      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-8 space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-retro text-4xl">Pick Your Interests</h1>
          <p className="text-muted-foreground">
            Choose up to 10 topics. We&apos;ll tune your stumbles to match.
            <br />
            <span className="text-xs">Or skip this and discover everything.</span>
          </p>
          {interests.length > 0 && (
            <Badge variant="secondary" className="font-retro text-sm">
              {interests.length}/10 selected
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {CATEGORIES.map((category) => {
            const isSelected = interests.includes(category);
            return (
              <button
                key={category}
                onClick={() => toggleInterest(category)}
                className={cn(
                  'relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200',
                  'hover:shadow-md hover:scale-[1.02] active:scale-[0.98]',
                  isSelected
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border bg-card hover:border-primary/30'
                )}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2">
                    <Check className="w-4 h-4 text-primary" />
                  </div>
                )}
                <span className="text-2xl">{CATEGORY_EMOJIS[category] || '📌'}</span>
                <span className={cn(
                  'text-sm font-medium capitalize',
                  isSelected ? 'text-primary' : 'text-foreground'
                )}>
                  {category}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex justify-center gap-3 mt-8">
          {interests.length > 0 && (
            <Button
              variant="outline"
              onClick={() => setInterests([])}
              className="rounded-full"
            >
              Clear all
            </Button>
          )}
          <Button
            onClick={() => navigate('/')}
            className="rounded-full px-8 bg-primary hover:bg-primary/90 font-retro text-lg"
          >
            {interests.length > 0 ? 'Start Stumbling!' : 'Skip & Stumble'}
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Interests;
