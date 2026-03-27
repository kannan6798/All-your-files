import SuperAdminLayout from '@/components/SuperAdminLayout';
import { Switch } from '@/components/ui/switch';
import { useNavigate } from "react-router-dom";
import { useState,useEffect } from 'react';
import axios from "axios";

const SuperAdminSettings = () => {

   const [user, setUser] = useState< | null>(null);
      const navigate = useNavigate();
  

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
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Configuration</p>
        <h1 className="text-3xl font-bold font-display tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure platform preferences and admin roles.</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="font-display font-bold text-sm mb-5">Platform Configuration</h2>
          <div className="space-y-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Platform Name</label>
              <input
                defaultValue="CA Admin Portal"
                className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Max Storage per Host (GB)</label>
              <input
                defaultValue="50"
                className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Default Plan</label>
              <select className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all">
                <option>Standard</option>
                <option>Premium</option>
                <option>Enterprise</option>
              </select>
            </div>
            <button className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-5 py-2.5 text-sm font-semibold rounded-lg hover:shadow-glow transition-all mt-2">
              Save Changes
            </button>
          </div>
        </div>
        <div className="glass-card p-6">
          <h2 className="font-display font-bold text-sm mb-5">Security</h2>
          <div className="space-y-5">
            <div className="flex items-center justify-between py-3 px-4 bg-muted/30 rounded-lg">
              <div>
                <p className="text-sm font-medium">Two-Factor Authentication</p>
                <p className="text-xs text-muted-foreground mt-0.5">Require 2FA for all admin users</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between py-3 px-4 bg-muted/30 rounded-lg">
              <div>
                <p className="text-sm font-medium">Session Timeout</p>
                <p className="text-xs text-muted-foreground mt-0.5">Auto-logout after inactivity</p>
              </div>
              <span className="font-display text-sm font-medium bg-card px-3 py-1 rounded-md border border-border">30 min</span>
            </div>
            <div className="flex items-center justify-between py-3 px-4 bg-muted/30 rounded-lg">
              <div>
                <p className="text-sm font-medium">IP Whitelisting</p>
                <p className="text-xs text-muted-foreground mt-0.5">Restrict access by IP</p>
              </div>
              <Switch />
            </div>
          </div>
        </div>
      </div>
    </SuperAdminLayout>
  );
};

export default SuperAdminSettings;
