import { useState,useEffect } from 'react';
import { Plus } from 'lucide-react';
import SuperAdminLayout from '@/components/SuperAdminLayout';
import { useAppStore } from '@/store/appStore';
import HostApplicationCard from '@/components/HostApplicationCard';
import CreateHostModal from '@/components/CreateHostModal';
import CredentialsModal from '@/components/CredentialsModal';
import type { HostApplication } from '@/store/appStore';
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from 'sonner';


const HostApplicationsPage = () => {
  const { hostApplications, addHostApplication } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [generatedCreds, setGeneratedCreds] = useState({ appId: '', apiKey: '' });

  const activeCount = hostApplications.filter(h => h.status === 'Active').length;
  const expiredCount = hostApplications.filter(h => h.status === 'Expired').length;

  const { setHostApplications } = useAppStore();

   const [user, setUser] = useState< | null>(null);
  const navigate = useNavigate();

  

useEffect(() => {
  const fetchHosts = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No auth token found. Please log in.');

      const response = await axios.get('/api/hosts', {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      console.log('Raw API response:', response.data);

      // Correctly get the array from the 'data' key
      const hostsArray = Array.isArray(response.data.data) ? response.data.data : [];

      const formattedHosts: HostApplication[] = hostsArray.map((host: any) => ({
        id: String(host.id),
        name: host.name,
        appId: host.application_id,
        adminEmail: host.admin_email,
        plan: host.plan,
        status: host.status || 'Active',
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

      console.log('Formatted hosts:', formattedHosts);

      setHostApplications(formattedHosts);
    } catch (err: any) {
      console.error('Failed to fetch hosts:', err.response?.data || err.message);
      alert('Failed to load host applications: ' + (err.message || 'Unknown error'));
    }
  };

  fetchHosts();
}, [setHostApplications]);



const handleCreate = async (newHost: { name: string; adminEmail: string; plan: HostApplication['plan'] }) => {
  const uniqueNumber = String(Date.now()).slice(-5);
  const appId = `FA-${new Date().getFullYear()}-${uniqueNumber}`;
  const apiKey = `sk_live_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // ✅ Email validation
  if (!newHost.adminEmail || !emailRegex.test(newHost.adminEmail)) {
    toast.error('Please enter a valid email address');
    return;
  }

  try {
    const token = localStorage.getItem('token');

    if (!token) {
      toast.error('You are not logged in. Please login first.');
      return;
    }

    const response = await fetch('/api/hosts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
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
      toast.error(error.message || 'Error storing host');
      return;
    }

    const savedHost = await response.json();

    const app: HostApplication = {
      id: String(savedHost.id || Date.now()),
      name: savedHost.name,
      appId: savedHost.application_id,
      plan: savedHost.plan,
      status: savedHost.status || 'Active',
      adminEmail: savedHost.admin_email,
      totalUsers: 0,
      storageUsed: 0,
      storageLimit: savedHost.plan === 'Enterprise' ? 10 : savedHost.plan === 'Premium' ? 5 : 2,
      lastActive: 'Just now',
      createdAt: savedHost.created_at || new Date().toISOString().split('T')[0],
    };

    addHostApplication(app);

    // ✅ Success toast
    toast.success('Host created successfully!');

    setGeneratedCreds({ appId: savedHost.application_id, apiKey: savedHost.api_key });
    setShowModal(false);
    setShowCredentials(true);

  } catch (err) {
    console.error(err);
    toast.error('Failed to store host. Check console.');
  }
};

  useEffect(() => {
  const checkSession = async () => {
    try {
      const response = await axios.get("/api/check-session", {
        withCredentials: true,
      });

      if (response.data.logged_in) {
        // ✅ store user in state or context
        setUser(response.data.user);
        navigate("/super-admin"); // or host dashboard based on role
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
