import { useState } from 'react';
import { X } from 'lucide-react';
import type { HostApplication } from '@/store/appStore';

interface Props {
  onClose: () => void;
  onCreate: (host: { name: string; adminEmail: string; plan: HostApplication['plan'] }) => void;
}

const CreateHostModal = ({ onClose, onCreate }: Props) => {
  const [newHost, setNewHost] = useState({ name: '', adminEmail: '', plan: 'Standard' as HostApplication['plan'] });

  return (
    <div className="fixed inset-0 bg-foreground/60 backdrop-blur-sm z-50 flex items-center justify-center animate-scale-in">
      <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-lifted">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 className="font-display font-bold text-lg">Create Host Application</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Organization Name</label>
            <input
              value={newHost.name}
              onChange={(e) => setNewHost({ ...newHost, name: e.target.value })}
              className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
              placeholder="Enter organization name"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Admin Email</label>
            <input
              value={newHost.adminEmail}
              onChange={(e) => setNewHost({ ...newHost, adminEmail: e.target.value })}
              className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
              placeholder="admin@organization.com"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Plan</label>
            <select
              value={newHost.plan}
              onChange={(e) => setNewHost({ ...newHost, plan: e.target.value as HostApplication['plan'] })}
              className="w-full border border-border bg-background px-4 py-3 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
            >
              <option value="Standard">Standard</option>
              <option value="Premium">Premium</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-border flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2.5 text-sm border border-border rounded-lg hover:bg-muted transition-colors font-medium">
            Cancel
          </button>
          <button
            onClick={() => onCreate(newHost)}
            disabled={!newHost.name || !newHost.adminEmail}
            className="px-5 py-2.5 text-sm bg-gradient-to-r from-primary to-primary/80 text-primary-foreground font-semibold rounded-lg hover:shadow-glow transition-all disabled:opacity-50 disabled:hover:shadow-none"
          >
            Create & Generate
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateHostModal;
