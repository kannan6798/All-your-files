import { Users, CreditCard, Building2, HardDrive, Plus, ArrowUpRight, Settings, Shield, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import SuperAdminLayout from '@/components/SuperAdminLayout';
import { useAppStore } from '@/store/appStore';
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// Type for host application
export interface HostApplication {
  id: string;
  name: string;
  appId: string;
  adminEmail: string;
  plan: 'Standard' | 'Premium' | 'Enterprise';
  status: 'Pending' | 'Active' | 'Expired';
  totalUsers: number;
  storageUsed: number;
  storageLimit: number;
  lastActive: string;
  createdAt: string;
}

const SuperAdminDashboard = () => {
  const navigate = useNavigate();

  // Local state for hosts
  const [hosts, setHosts] = useState<HostApplication[]>([]);
  const [user, setUser] = useState<any | null>(null);

  // Metrics calculation
  const totalAdmins = hosts.length;
  const activeSubscriptions = hosts.filter((h) => h.status === 'Active').length;
  const totalApps = hosts.length;
  const totalStorage = hosts.reduce((sum, h) => sum + h.storageUsed, 0);

  const metrics = [
    { label: 'Total Admins', value: totalAdmins, sub: 'Host administrators', icon: Users, color: 'text-primary' },
    { label: 'Active Subscriptions', value: activeSubscriptions, sub: 'Currently active', icon: CreditCard, color: 'text-success' },
    { label: 'Total Host Apps', value: totalApps, sub: 'Registered orgs', icon: Building2, color: 'text-accent' },
    {
      label: 'Total Storage',
      value: `${totalStorage.toFixed(1)} GB`,
      sub: `${((totalStorage / 50) * 100).toFixed(0)}% of 50 GB`,
      icon: HardDrive,
      color: 'text-warning',
      showBar: true,
      barPercent: (totalStorage / 50) * 100,
    },
  ];

  const quickActions = [
    { label: 'Manage Hosts', desc: 'View and create host applications', icon: Building2, path: '/super-admin/hosts' },
    { label: 'Platform Settings', desc: 'Configure platform preferences', icon: Settings, path: '/super-admin/settings' },
    { label: 'Admin Roles', desc: 'Manage access and permissions', icon: Shield, path: '/super-admin/settings' },
  ];

  // Fetch host applications
  useEffect(() => {
    const fetchHosts = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No auth token found');

        const response = await axios.get('/api/hosts', {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });

        const hostsArray = Array.isArray(response.data.data) ? response.data.data : [];

        const formattedHosts: HostApplication[] = hostsArray.map((host: any) => ({
          id: String(host.id),
          name: host.name,
          appId: host.application_id,
          adminEmail: host.admin_email,
          plan: host.plan,
          status: host.status || 'Pending',
          totalUsers: host.total_users || 0,
          storageUsed: host.storage_used || 0,
          storageLimit:
            host.plan === 'Enterprise'
              ? 10
              : host.plan === 'Premium'
              ? 5
              : 2,
          lastActive: host.last_active || 'Just now',
          createdAt: host.created_at?.split('T')[0] || '',
        }));

        setHosts(formattedHosts);
      } catch (err: any) {
        console.error('Failed to fetch hosts:', err.response?.data || err.message);
      }
    };

    fetchHosts();
  }, []);

  // Check session
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await axios.get("/api/check-session", { withCredentials: true });
        if (response.data.logged_in) {
          setUser(response.data.user);
          navigate("/super-admin");
        }
      } catch (error) {
        console.error("Session check failed:", error);
      }
    };

    checkSession();
  }, [navigate]);

  return (
    <SuperAdminLayout>
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Overview</p>
          <h1 className="text-3xl font-bold font-display tracking-tight">Platform Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Monitor and manage all host applications.</p>
        </div>
        <Link
          to="/super-admin/hosts"
          className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-5 py-2.5 text-sm font-semibold rounded-lg hover:shadow-glow transition-all duration-200 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          New Host
        </Link>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {metrics.map((m) => (
          <div key={m.label} className="metric-block">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${m.color}`}>
                <m.icon className="w-5 h-5" />
              </div>
              <TrendingUp className="w-4 h-4 text-success/60" />
            </div>
            <p className="metric-value mb-1">{m.value}</p>
            {m.showBar && (
              <div className="bar-gauge my-2">
                <div className="bar-gauge-fill bg-gradient-to-r from-primary to-primary/60" style={{ width: `${m.barPercent}%` }} />
              </div>
            )}
            <p className="metric-label mt-1">{m.label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{m.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_340px] gap-6">
        {/* Recent Host Applications */}
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-display font-semibold text-sm">Recent Host Applications</h2>
            <Link to="/super-admin/hosts" className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium transition-colors">
              View All <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          {(hosts.length === 0) ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-14 h-14 bg-muted rounded-2xl flex items-center justify-center mb-4 text-muted-foreground">
                <Building2 className="w-6 h-6" />
              </div>
              <p className="font-display font-semibold text-sm mb-1">No host applications yet</p>
              <p className="text-xs text-muted-foreground mb-5">Create your first host to get started.</p>
              <Link
                to="/super-admin/hosts"
                className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-5 py-2.5 text-sm font-semibold rounded-lg hover:shadow-glow transition-all"
              >
                Create First Host
              </Link>
            </div>
          ) : (
            <div>
              {hosts.slice(0, 4).map((host) => (
                <div key={host.id} className="flex items-center justify-between px-5 py-3.5 border-b border-border/50 last:border-b-0 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-muted to-muted/50 rounded-lg flex items-center justify-center text-muted-foreground">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{host.name}</p>
                      <p className="text-xs text-muted-foreground">ID: {host.appId} · {host.lastActive}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`status-badge ${
                      host.plan === 'Enterprise' ? 'bg-primary/10 text-primary' :
                      host.plan === 'Premium' ? 'bg-accent/10 text-accent' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {host.plan}
                    </span>
                    <span className={`status-badge ${
                      host.status === 'Active' ? 'bg-success/10 text-success' :
                      host.status === 'Expired' ? 'bg-destructive/10 text-destructive' :
                      'bg-warning/10 text-warning'
                    }`}>
                      {host.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-display font-semibold text-sm">Quick Actions</h2>
          </div>
          <div className="p-2">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                to={action.path}
                className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-muted/50 transition-all group"
              >
                <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                  <action.icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{action.label}</p>
                  <p className="text-xs text-muted-foreground">{action.desc}</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground/0 group-hover:text-muted-foreground transition-all" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </SuperAdminLayout>
  );
};

export default SuperAdminDashboard;