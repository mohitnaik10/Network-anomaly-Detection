import { Shield, Wifi, WifiOff, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TopBarProps {
  connected: boolean;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function TopBar({ connected, theme, onToggleTheme }: TopBarProps) {
  return (
    <header className="h-14 border-b border-border/50 bg-card/50 backdrop-blur-xl flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <Shield className="h-6 w-6 text-primary" />
        <h1 className="text-lg font-bold tracking-tight hidden sm:block">NetShield AI</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${connected ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
          {connected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          {connected ? 'Connected' : 'Disconnected'}
        </div>
        <Button variant="ghost" size="icon" onClick={onToggleTheme} className="h-9 w-9">
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
    </header>
  );
}
