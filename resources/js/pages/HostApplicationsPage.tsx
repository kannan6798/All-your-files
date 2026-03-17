import { useState,useEffect } from 'react';
import { Plus } from 'lucide-react';
import SuperAdminLayout from '@/components/SuperAdminLayout';
import { useAppStore } from '@/store/appStore';
import HostApplicationCard from '@/components/HostApplicationCard';
import CreateHostModal from '@/components/CreateHostModal';
import CredentialsModal from '@/components/CredentialsModal';
import type { HostApplication } from '@/store/appStore';


const HostApplicationsPage = () => {
  const { hostApplications, addHostApplication } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [generatedCreds, setGeneratedCreds] = useState({ appId: '', apiKey: '' });

  const activeCount = hostApplications.filter(h => h.status === 'Active').length;
  const expiredCount = hostApplications.filter(h => h.status === 'Expired').length;

  const { setHostApplications } = useAppStore();

  

useEffect(() => {
  const fetchHosts = async () => {
    try {
      const res = await fetch('/api/hosts');
      if (!res.ok) throw new Error('Failed to fetch hosts');

      const data = await res.json();

      const formattedHosts: HostApplication[] = data.map((host: any) => ({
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

      setHostApplications(formattedHosts);
    } catch (err) {
      console.error(err);
      alert('Failed to load host applications');
    }
  };

  fetchHosts();
}, [setHostApplications]);

 const handleCreate = async (newHost: { name: string; adminEmail: string; plan: HostApplication['plan'] }) => {
  const appId = `FA-${new Date().getFullYear()}-${String(hostApplications.length + 1).padStart(3, '0')}`;
  const apiKey = `sk_live_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;

  try {
    // Send to backend
    const response = await fetch('/api/hosts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        name: newHost.name,
        admin_email: newHost.adminEmail,
        plan: newHost.plan,
        application_id: appId,
        api_key: apiKey,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      alert('Error storing host: ' + (error.message || 'Unknown error'));
      return;
    }

    const savedHost = await response.json();

    // Update local store exactly like before
    const app: HostApplication = {
      id: String(savedHost.id || Date.now()), // use backend ID if available
      name: savedHost.name,
      appId: savedHost.application_id,
      plan: savedHost.plan,
      status: savedHost.status || 'Pending',
      adminEmail: savedHost.admin_email,
      totalUsers: 0,
      storageUsed: 0,
      storageLimit: savedHost.plan === 'Enterprise' ? 10 : savedHost.plan === 'Premium' ? 5 : 2,
      lastActive: 'Just now',
      createdAt: savedHost.created_at || new Date().toISOString().split('T')[0],
    };

    addHostApplication(app);

    // Show generated credentials
    setGeneratedCreds({ appId: savedHost.application_id, apiKey: savedHost.api_key });
    setShowModal(false);
    setShowCredentials(true);
    
  } catch (err) {
    console.error(err);
    alert('Failed to store host. Check console.');
  }
};

  return (
    <SuperAdminLayout>
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Management</p>
          <h1 className="text-3xl font-bold font-display tracking-tight">Deployed Application Instances</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage and monitor all host application deployments.</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-success" />
              <span className="text-muted-foreground">{activeCount} Active</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-destructive" />
              <span className="text-muted-foreground">{expiredCount} Expired</span>
            </span>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-5 py-2.5 text-sm font-semibold rounded-lg hover:shadow-glow transition-all duration-200 active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            New Instance
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {hostApplications.length === 0 ? (
          <div className="glass-card flex flex-col items-center justify-center py-24 animate-fade-in">
            <p className="font-display font-bold text-lg mb-1">No Deployed Instances</p>
            <p className="text-sm text-muted-foreground mb-6">Create your first host application to get started.</p>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-6 py-3 text-sm font-semibold rounded-lg hover:shadow-glow transition-all"
            >
              <Plus className="w-4 h-4" />
              Create Host Application
            </button>
          </div>
        ) : (
          hostApplications.map((host) => (
            <HostApplicationCard
              key={host.id}
              host={host}
              isExpanded={expandedId === host.id}
              onToggle={() => setExpandedId(expandedId === host.id ? null : host.id)}
            />
          ))
        )}
      </div>

      {showModal && (
        <CreateHostModal
          onClose={() => setShowModal(false)}
          onCreate={handleCreate}
        />
      )}

      {showCredentials && (
        <CredentialsModal
          appId={generatedCreds.appId}
          apiKey={generatedCreds.apiKey}
          onClose={() => setShowCredentials(false)}
        />
      )}
    </SuperAdminLayout>
  );
};

export default HostApplicationsPage;
