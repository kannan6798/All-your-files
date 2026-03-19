import { Building2, Users, Lock, HardDrive } from 'lucide-react';
import type { HostApplication } from '@/store/appStore';

interface Props {
  host: HostApplication;
  isExpanded: boolean;
  onToggle: () => void;
}

const PlanBadge = ({ plan }: { plan: HostApplication['plan'] }) => (
  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
    plan === 'Enterprise' ? 'bg-primary text-primary-foreground' :
    plan === 'Premium' ? 'bg-accent/15 text-accent border border-accent/20' :
    'bg-muted text-muted-foreground'
  }`}>
    {plan}
  </span>
);

const StatusBadge = ({ status }: { status: HostApplication['status'] }) => (
  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
    status === 'Active' ? 'bg-success/15 text-success border border-success/20' :
    status === 'Expired' ? 'bg-destructive/15 text-destructive border border-destructive/20' :
    'bg-warning/15 text-warning border border-warning/20'
  }`}>
    {status}
  </span>
);

const HostApplicationCard = ({ host, isExpanded, onToggle }: Props) => {
  const storagePercent = (host.storageUsed / host.storageLimit) * 100;
  const expiryDate = new Date(host.createdAt);
  expiryDate.setFullYear(expiryDate.getFullYear() + 3);

  return (
    <div
      className={`border rounded-xl transition-all duration-300 cursor-pointer ${
        isExpanded
          ? 'border-primary/20 bg-card shadow-lg'
          : 'border-border bg-card hover:border-primary/10 hover:shadow-md'
      }`}
      onClick={onToggle}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between px-6 py-4">
         <div className="flex items-center gap-4 min-w-0">
          <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center text-muted-foreground shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-display font-bold text-sm">{host.name}</p>
            <p className="text-xs text-muted-foreground">
              ID: {host.appId} · Last active: {host.lastActive}
            </p>
          </div>
        </div>
       {/* Storage indicator */}
        <div className="hidden sm:flex items-center gap-2.5 mx-6 shrink-0">
          <HardDrive className="w-3.5 h-3.5 text-muted-foreground" />
          <div className="w-28">
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[10px] text-muted-foreground">{host.storageUsed} / {host.storageLimit} GB</span>
            </div>
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  storagePercent > 80 ? 'bg-destructive' : storagePercent > 50 ? 'bg-warning' : 'bg-primary'
                }`}
                style={{ width: `${Math.min(storagePercent, 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PlanBadge plan={host.plan} />
          <StatusBadge status={host.status} />
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="px-6 pb-6 animate-fade-in" onClick={(e) => e.stopPropagation()}>
          <div className="border-t border-border pt-5">
            <div className="grid grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Application Account */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3">
                    Application Account
                  </h4>
                  <div className="space-y-2.5">
                    <DetailRow label="Firm Name" value={host.name} />
                    <DetailRow label="Firm ID" value={host.appId} />
                    <DetailRow label="Registered Email" value={host.adminEmail} />
                    <DetailRow label="App Version" value="v2.4.1" />
                  </div>
                </div>

                {/* Data Usage */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3">
                    Data Usage
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm text-muted-foreground">Storage</span>
                        <span className="text-sm font-display font-bold">{host.storageUsed} / {host.storageLimit} GB</span>
                      </div>
                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all duration-500"
                          style={{ width: `${storagePercent}%` }}
                        />
                      </div>
                    </div>
                    <DetailRow label="Data Transfer" value={`${Math.round(host.storageUsed * 370)} MB`} />
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Subscription */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3">
                    Subscription
                  </h4>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Plan</span>
                      <PlanBadge plan={host.plan} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Status</span>
                      <StatusBadge status={host.status} />
                    </div>
                    <DetailRow
                      label="Expires"
                      value={expiryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    />
                  </div>
                </div>

                {/* End Users */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3">
                    End Users
                  </h4>
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center text-muted-foreground">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-display text-3xl font-bold leading-none">{host.totalUsers}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Registered users (count only)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
                    <Lock className="w-3 h-3" />
                    <span>No personal details, names, or contact information is displayed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="text-sm font-medium">{value}</span>
  </div>
);

export default HostApplicationCard;
