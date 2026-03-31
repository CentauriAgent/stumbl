import { useSeoMeta } from '@unhead/react';
import { Compass, Shuffle, Zap, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StumblToolbar } from '@/components/StumblToolbar';
import { DiscoveryCard } from '@/components/DiscoveryCard';
import { useStumble } from '@/hooks/useStumble';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

const Index = () => {
  useSeoMeta({
    title: 'Stumbl — Serendipitous Discovery on Nostr',
    description: 'StumbleUpon reborn on Nostr. Hit the button, discover something amazing.',
  });

  const { currentEvent, stumble, stumbleCount, isStumbling, poolSize, isLoading } = useStumble();
  const [interests] = useLocalStorage<string[]>('stumbl:interests', []);

  return (
    <div className="min-h-screen bg-background">
      <StumblToolbar stumbleCount={stumbleCount} />

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Hero area when no stumble yet */}
        {!currentEvent && !isStumbling && (
          <div className="text-center py-12 space-y-8">
            {/* Retro globe/compass icon */}
            <div className="relative inline-block">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mx-auto">
                <Compass className="w-16 h-16 text-primary animate-spin" style={{ animationDuration: '20s' }} />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="font-retro text-5xl sm:text-6xl text-foreground">
                Discover Something New
              </h1>
              <p className="text-lg text-muted-foreground max-w-md mx-auto">
                Remember StumbleUpon? That magical feeling of finding something amazing by accident?
                It&apos;s back. Powered by Nostr.
              </p>
            </div>

            {interests.length === 0 && (
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Shuffle className="w-4 h-4" />
                <Link to="/interests" className="underline hover:text-primary transition-colors">
                  Pick your interests
                </Link>
                <span>for better stumbles, or just dive in!</span>
              </div>
            )}
          </div>
        )}

        {/* The Big Stumble Button */}
        <div className="flex justify-center my-8">
          <Button
            onClick={stumble}
            disabled={isStumbling || isLoading}
            size="lg"
            className={cn(
              'stumble-btn-pulse rounded-full px-12 py-7 text-xl font-retro tracking-wider shadow-2xl',
              'bg-gradient-to-r from-stumbl-green to-stumbl-green-light hover:from-stumbl-green-light hover:to-stumbl-green',
              'text-white border-2 border-stumbl-green-dark/30',
              'transition-all duration-300',
              isStumbling && 'animate-none opacity-70',
              isLoading && 'animate-none opacity-50',
            )}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Compass className="w-6 h-6 animate-spin" />
                Loading...
              </span>
            ) : isStumbling ? (
              <span className="flex items-center gap-2">
                <Shuffle className="w-6 h-6 animate-spin" />
                Stumbling...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Compass className="w-6 h-6" />
                STUMBLE!
              </span>
            )}
          </Button>
        </div>

        {/* Pool info */}
        {poolSize > 0 && (
          <p className="text-center text-xs text-muted-foreground mb-6">
            {poolSize} discoveries waiting • {interests.length > 0 ? `Filtered by ${interests.length} interests` : 'All topics'}
          </p>
        )}

        {/* Discovery Card */}
        {isStumbling && (
          <div className="max-w-2xl mx-auto">
            <Skeleton className="h-64 rounded-xl" />
          </div>
        )}

        {currentEvent && !isStumbling && (
          <DiscoveryCard event={currentEvent} />
        )}

        {/* First-time helper */}
        {!currentEvent && !isStumbling && (
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div className="space-y-2 p-6 rounded-xl bg-card border">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Compass className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-retro text-xl">Stumble</h3>
              <p className="text-sm text-muted-foreground">
                Hit the button and discover random, interesting content from across Nostr
              </p>
            </div>
            <div className="space-y-2 p-6 rounded-xl bg-card border">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                <Zap className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-retro text-xl">React</h3>
              <p className="text-sm text-muted-foreground">
                Thumbs up the gems, thumbs down the duds. Your reactions shape the network.
              </p>
            </div>
            <div className="space-y-2 p-6 rounded-xl bg-card border">
              <div className="w-12 h-12 rounded-full bg-stumbl-green/10 flex items-center justify-center mx-auto">
                <ArrowRight className="w-6 h-6 text-stumbl-green" />
              </div>
              <h3 className="font-retro text-xl">Share</h3>
              <p className="text-sm text-muted-foreground">
                Found something cool? Share links and content for others to discover.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 py-8 text-center text-sm text-muted-foreground">
        <p className="font-retro text-lg">
          Stumbl — Built on{' '}
          <a href="https://nostr.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
            Nostr
          </a>
        </p>
        <p className="mt-1 text-xs">
          Inspired by StumbleUpon (2001-2018). The serendipity never died.
        </p>
      </footer>
    </div>
  );
};

export default Index;
