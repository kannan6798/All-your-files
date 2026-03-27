import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Database, CreditCard, HardDrive, Settings, LogOut, FolderTree, Layers, ClipboardCheck, User } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/host' },
  { label: 'Categories', icon: FolderTree, path: '/host/categories' },
  { label: 'Users', icon: Users, path: '/host/users' },
  { label: 'Mapping', icon: Database, path: '/host/mapping' },
  { label: 'Audit', icon: ClipboardCheck, path: '/host/audit' },
  { label: 'Subscriptions', icon: CreditCard, path: '/host/subscriptions' },
  { label: 'Storage', icon: HardDrive, path: '/host/storage' },
  { label: 'Profile', icon: User, path: '/host/profile' },
  { label: 'Settings', icon: Settings, path: '/host/settings' },
];

const HostAdminSidebar = () => {
  const location = useLocation();

  return (
    <aside className="w-[240px] min-h-screen bg-sidebar flex flex-col border-r border-sidebar-border fixed left-0 top-0 z-40">
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-accent to-accent/60 rounded-xl flex items-center justify-center">
            <Layers className="w-4.5 h-4.5 text-accent-foreground" />
          </div>
          <div>
            <p className="text-sidebar-foreground font-display text-sm font-bold tracking-tight">Host Admin</p>
            <p className="text-[10px] text-accent/80 uppercase tracking-[0.2em] font-medium">Portal</p>
          </div>
        </div>
      </div>

      <div className="px-4 pt-6">
        <p className="text-[10px] uppercase tracking-[0.2em] text-sidebar-foreground/30 font-semibold px-3 mb-3">Management</p>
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
                  ? 'bg-accent/15 text-accent font-medium shadow-sm'
                  : 'text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/60'
              }`}
            >
              <item.icon className={`w-[18px] h-[18px] ${isActive ? 'text-accent' : ''}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 m-3 mb-4 bg-sidebar-accent/50 rounded-xl border border-sidebar-border">
        <p className="text-xs text-sidebar-foreground font-medium truncate">admin@solomon.com</p>
        <p className="text-[10px] text-accent font-semibold uppercase tracking-wider mt-0.5">Host Admin</p>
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

export default HostAdminSidebar;
