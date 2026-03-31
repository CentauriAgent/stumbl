import { Link, useLocation } from 'react-router-dom';
import { Compass, Share2, Clock, Sparkles } from 'lucide-react';
import { LoginArea } from '@/components/auth/LoginArea';
import { cn } from '@/lib/utils';

interface StumblToolbarProps {
  stumbleCount?: number;
}

export function StumblToolbar({ stumbleCount = 0 }: StumblToolbarProps) {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Compass, label: 'Stumble' },
    { path: '/interests', icon: Sparkles, label: 'Interests' },
    { path: '/share', icon: Share2, label: 'Share' },
    { path: '/history', icon: Clock, label: 'History' },
  ];

  return (
    <header className="stumble-toolbar sticky top-0 z-50 border-b border-white/10 shadow-lg">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <span className="font-retro text-2xl text-white tracking-wide">
              Stumbl
            </span>
          </Link>

          {/* Nav */}
          <nav className="hidden sm:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'toolbar-btn flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium',
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'text-white/70 hover:text-white'
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {stumbleCount > 0 && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white/90 text-sm">
                <span className="font-retro text-lg">{stumbleCount}</span>
                <span className="text-xs text-white/60">stumbles</span>
              </div>
            )}
            <LoginArea className="max-w-40" />
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="sm:hidden flex border-t border-white/10">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex-1 flex flex-col items-center gap-0.5 py-2 text-xs',
                isActive ? 'text-white bg-white/10' : 'text-white/60'
              )}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
