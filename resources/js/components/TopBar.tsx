import { Bell, Search, User } from 'lucide-react';

const TopBar = () => {
  return (
    <header className="h-14 border-b border-border bg-card/80 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Search..."
            className="pl-9 pr-4 py-2 text-sm bg-muted/50 border-0 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-card transition-all placeholder:text-muted-foreground/60"
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full ring-2 ring-card" />
        </button>
        <div className="w-px h-6 bg-border" />
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/70 text-primary-foreground flex items-center justify-center font-display text-xs font-bold rounded-lg">
            AD
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium leading-none">Admin</p>
            <p className="text-[11px] text-muted-foreground">Super Admin</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
