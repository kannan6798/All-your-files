import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Building2, Settings, LogOut, Sparkles, User } from 'lucide-react';

const navItems = [
  
  { label: 'Dashboard', icon: LayoutDashboard, path: '/super-admin' },
  { label: 'Host Applications', icon: Building2, path: '/super-admin/hosts' },
  { label: 'Profile', icon: User, path: '/super-admin-profile' },
  { label: 'Settings', icon: Settings, path: '/super-admin/settings' },
];

const SuperAdminSidebar = () => {
  const location = useLocation();

  return (
    <aside className="w-[240px] min-h-screen bg-sidebar flex flex-col border-r border-sidebar-border fixed left-0 top-0 z-40">
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-sidebar-primary to-sidebar-primary/60 rounded-xl flex items-center justify-center shadow-glow">
            <Sparkles className="w-4.5 h-4.5 text-sidebar-primary-foreground" />
          </div>
          <div>
            <p className="text-sidebar-foreground font-display text-sm font-bold tracking-tight">CA Admin</p>
            <p className="text-[10px] text-sidebar-foreground/40 uppercase tracking-[0.2em] font-medium">Platform</p>
          </div>
        </div>
      </div>

      <div className="px-4 pt-6">
        <p className="text-[10px] uppercase tracking-[0.2em] text-sidebar-foreground/30 font-semibold px-3 mb-3">Navigation</p>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-sidebar-primary/15 text-sidebar-primary font-medium shadow-sm'
                  : 'text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/60'
              }`}
            >
              <item.icon className={`w-[18px] h-[18px] ${isActive ? 'text-sidebar-primary' : ''}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 m-3 mb-4 bg-sidebar-accent/50 rounded-xl border border-sidebar-border">
        <p className="text-xs text-sidebar-foreground font-medium truncate">allyourfiles@allfiles.com</p>
        <p className="text-[10px] text-sidebar-primary font-semibold uppercase tracking-wider mt-0.5">Super Admin</p>
        <Link
          to="/"
          className="flex items-center gap-2 text-sidebar-foreground/40 hover:text-sidebar-foreground text-xs mt-3 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </Link>
      </div>
    </aside>
  );
};

export default SuperAdminSidebar;
