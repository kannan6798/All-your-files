import { useState } from 'react';
import HostAdminLayout from '@/components/HostAdminLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import {
  ClipboardCheck, Users, GripVertical, Plus, Edit2, Lock, Unlock, Eye,
  CheckCircle2, Circle, Mail, Upload, Trash2, ChevronDown, ChevronRight,
  ShieldCheck, UserCheck, User
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Types
type Role = 'Staff' | 'Senior' | 'Team Leader';
type SignStatus = 'pending' | 'signed';
type ProcedureStatus = 'pending' | 'in-progress' | 'completed' | 'locked';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  userId: string;
}

interface SubProcedure {
  id: string;
  description: string;
  doneBy: { memberId: string; status: SignStatus };
  checkedBy: { memberId: string; status: SignStatus };
  files: { name: string; type: string; uploadedAt: string }[];
}

interface AuditProcedure {
  id: string;
  name: string;
  description: string;
  order: number;
  status: ProcedureStatus;
  locked: boolean;
  subProcedures: SubProcedure[];
  signOff: {
    staff: SignStatus;
    senior: SignStatus;
    teamLeader: SignStatus;
  };
}

// Mock Data
const initialTeam: TeamMember[] = [
  { id: 't1', name: 'Reshma Kumar', email: 'reshma@solomon.com', role: 'Team Leader', userId: 'TL-001' },
  { id: 't2', name: 'Joicy Thomas', email: 'joicy@solomon.com', role: 'Staff', userId: 'ST-001' },
  { id: 't3', name: 'Anita Menon', email: 'anita@solomon.com', role: 'Senior', userId: 'SR-001' },
];

const initialProcedures: AuditProcedure[] = [
  {
    id: 'p1', name: 'Opening Balance Verification', description: 'Verify opening balances against prior year audited financials.',
    order: 1, status: 'in-progress', locked: false,
    subProcedures: [
      {
        id: 'sp1', description: 'Match trial balance with last year closing',
        doneBy: { memberId: 't2', status: 'signed' },
        checkedBy: { memberId: 't3', status: 'pending' },
        files: [{ name: 'TB_Match_2024.xlsx', type: 'xlsx', uploadedAt: '2026-03-10' }],
      },
      {
        id: 'sp2', description: 'Verify brought forward adjustments',
        doneBy: { memberId: 't2', status: 'pending' },
        checkedBy: { memberId: 't3', status: 'pending' },
        files: [],
      },
    ],
    signOff: { staff: 'signed', senior: 'pending', teamLeader: 'pending' },
  },
  {
    id: 'p2', name: 'Revenue Recognition Testing', description: 'Test revenue cut-off and recognition policies.',
    order: 2, status: 'pending', locked: false,
    subProcedures: [
      {
        id: 'sp3', description: 'Sample invoices for cut-off testing',
        doneBy: { memberId: 't2', status: 'pending' },
        checkedBy: { memberId: 't3', status: 'pending' },
        files: [],
      },
    ],
    signOff: { staff: 'pending', senior: 'pending', teamLeader: 'pending' },
  },
  {
    id: 'p3', name: 'Bank Reconciliation', description: 'Reconcile bank statements with book balances.',
    order: 3, status: 'completed', locked: true,
    subProcedures: [
      {
        id: 'sp4', description: 'Match bank statement entries',
        doneBy: { memberId: 't2', status: 'signed' },
        checkedBy: { memberId: 't3', status: 'signed' },
        files: [{ name: 'BankRecon_Mar2026.pdf', type: 'pdf', uploadedAt: '2026-03-12' }],
      },
    ],
    signOff: { staff: 'signed', senior: 'signed', teamLeader: 'signed' },
  },
];

// Current user simulation — in real app comes from auth
const CURRENT_USER_ROLE: Role = 'Team Leader';
const CURRENT_USER_ID = 't1';

const roleIcon = (role: Role) => {
  if (role === 'Team Leader') return <ShieldCheck className="w-3.5 h-3.5" />;
  if (role === 'Senior') return <UserCheck className="w-3.5 h-3.5" />;
  return <User className="w-3.5 h-3.5" />;
};

const roleBadgeClass = (role: Role) => {
  if (role === 'Team Leader') return 'bg-primary/15 text-primary border-primary/20';
  if (role === 'Senior') return 'bg-accent/15 text-accent border-accent/20';
  return 'bg-muted text-muted-foreground border-border';
};

const statusBadge = (status: ProcedureStatus) => {
  const map: Record<ProcedureStatus, { label: string; cls: string }> = {
    pending: { label: 'Pending', cls: 'bg-muted text-muted-foreground' },
    'in-progress': { label: 'In Progress', cls: 'bg-primary/15 text-primary' },
    completed: { label: 'Completed', cls: 'bg-accent/15 text-accent' },
    locked: { label: 'Locked', cls: 'bg-destructive/15 text-destructive' },
  };
  const s = map[status];
  return <span className={`status-badge ${s.cls}`}>{s.label}</span>;
};

const HostAuditPage = () => {
  const { toast } = useToast();
  const isTeamLeader = CURRENT_USER_ROLE === 'Team Leader';

  // Team state
  const [team, setTeam] = useState<TeamMember[]>(initialTeam);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMember, setNewMember] = useState({ name: '', email: '', role: 'Staff' as Role });

  // Procedures state
  const [procedures, setProcedures] = useState<AuditProcedure[]>(initialProcedures);
  const [expandedProc, setExpandedProc] = useState<string | null>('p1');
  const [showAddProcedure, setShowAddProcedure] = useState(false);
  const [showAddSubProc, setShowAddSubProc] = useState<string | null>(null);
  const [editingDesc, setEditingDesc] = useState<{ id: string; type: 'proc' | 'sub'; desc: string } | null>(null);
  const [newProcName, setNewProcName] = useState('');
  const [newProcDesc, setNewProcDesc] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const getMember = (id: string) => team.find(m => m.id === id);

  // --- Team Tab Handlers ---
  const handleAddMember = () => {
    if (!newMember.name || !newMember.email) return;
    const id = `t${Date.now()}`;
    const userId = `${newMember.role === 'Team Leader' ? 'TL' : newMember.role === 'Senior' ? 'SR' : 'ST'}-${String(team.length + 1).padStart(3, '0')}`;
    setTeam([...team, { ...newMember, id, userId }]);
    setNewMember({ name: '', email: '', role: 'Staff' });
    setShowAddMember(false);
    toast({ title: 'Member Added', description: `${newMember.name} added as ${newMember.role}` });
  };

  const handleRemoveMember = (id: string) => {
    setTeam(team.filter(m => m.id !== id));
    toast({ title: 'Member Removed' });
  };

  // --- Procedure Tab Handlers ---
  const handleAddProcedure = () => {
    if (!newProcName) return;
    const id = `p${Date.now()}`;
    setProcedures([...procedures, {
      id, name: newProcName, description: newProcDesc, order: procedures.length + 1,
      status: 'pending', locked: false, subProcedures: [],
      signOff: { staff: 'pending', senior: 'pending', teamLeader: 'pending' },
    }]);
    setNewProcName('');
    setNewProcDesc('');
    setShowAddProcedure(false);
    toast({ title: 'Procedure Added' });
  };

  const handleAddSubProcedure = (procId: string) => {
    if (!newSubDesc) return;
    setProcedures(procedures.map(p => p.id === procId ? {
      ...p, subProcedures: [...p.subProcedures, {
        id: `sp${Date.now()}`, description: newSubDesc,
        doneBy: { memberId: '', status: 'pending' as SignStatus },
        checkedBy: { memberId: '', status: 'pending' as SignStatus },
        files: [],
      }]
    } : p));
    setNewSubDesc('');
    setShowAddSubProc(null);
    toast({ title: 'Sub-Procedure Added' });
  };

  const handleSaveDesc = () => {
    if (!editingDesc) return;
    if (editingDesc.type === 'proc') {
      setProcedures(procedures.map(p => p.id === editingDesc.id ? { ...p, description: editingDesc.desc } : p));
    } else {
      setProcedures(procedures.map(p => ({
        ...p,
        subProcedures: p.subProcedures.map(sp => sp.id === editingDesc.id ? { ...sp, description: editingDesc.desc } : sp),
      })));
    }
    setEditingDesc(null);
    toast({ title: 'Description Updated' });
  };

  const handleSignSubProc = (procId: string, subId: string, field: 'doneBy' | 'checkedBy') => {
    setProcedures(procedures.map(p => {
      if (p.id !== procId) return p;
      const updated = {
        ...p,
        subProcedures: p.subProcedures.map(sp => {
          if (sp.id !== subId) return sp;
          return { ...sp, [field]: { ...sp[field], memberId: CURRENT_USER_ID, status: 'signed' as SignStatus } };
        }),
      };
      // Check if all sub-procedures done/checked → enable sign-off tabs
      const allDone = updated.subProcedures.every(sp => sp.doneBy.status === 'signed');
      const allChecked = updated.subProcedures.every(sp => sp.checkedBy.status === 'signed');
      if (allDone) updated.signOff = { ...updated.signOff, staff: 'signed' };
      if (allChecked) updated.signOff = { ...updated.signOff, senior: 'signed' };
      if (allDone && allChecked && updated.signOff.teamLeader === 'signed') {
        updated.status = 'completed';
      } else if (allDone || allChecked) {
        updated.status = 'in-progress';
      }
      return updated;
    }));
    // Simulate notification
    const proc = procedures.find(p => p.id === procId);
    const sub = proc?.subProcedures.find(s => s.id === subId);
    toast({
      title: '📧 Notification Sent',
      description: `Intimation: "${getMember(CURRENT_USER_ID)?.name} has completed ${sub?.description} and has handed over to the next reviewer."`,
    });
  };

  const handleSignOff = (procId: string) => {
    if (!isTeamLeader) return;
    setProcedures(procedures.map(p => {
      if (p.id !== procId) return p;
      return { ...p, signOff: { ...p.signOff, teamLeader: 'signed' }, status: 'completed' };
    }));
    toast({ title: 'Signed Off', description: 'Procedure signed off by Team Leader.' });
  };

  const handleLock = (procId: string) => {
    if (!isTeamLeader) return;
    const proc = procedures.find(p => p.id === procId);
    if (!proc || proc.signOff.staff !== 'signed' || proc.signOff.senior !== 'signed' || proc.signOff.teamLeader !== 'signed') {
      toast({ title: 'Cannot Lock', description: 'All three sign-offs must be completed before locking.', variant: 'destructive' });
      return;
    }
    setProcedures(procedures.map(p => p.id === procId ? { ...p, locked: true, status: 'locked' } : p));
    toast({ title: '🔒 Procedure Locked', description: 'Files are now view-only.' });
  };

  const handleFileUpload = (procId: string, subId: string) => {
    const fileName = `Upload_${Date.now()}.pdf`;
    setProcedures(procedures.map(p => p.id === procId ? {
      ...p, subProcedures: p.subProcedures.map(sp => sp.id === subId ? {
        ...sp, files: [...sp.files, { name: fileName, type: 'pdf', uploadedAt: new Date().toISOString().split('T')[0] }]
      } : sp)
    } : p));
    toast({ title: 'File Uploaded', description: fileName });
  };

  // Drag reorder (team leader only)
  const handleDragStart = (id: string) => setDraggedId(id);
  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId || !isTeamLeader) return;
    const fromIdx = procedures.findIndex(p => p.id === draggedId);
    const toIdx = procedures.findIndex(p => p.id === targetId);
    const reordered = [...procedures];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    reordered.forEach((p, i) => p.order = i + 1);
    setProcedures(reordered);
  };
  const handleDragEnd = () => setDraggedId(null);

  return (
    <HostAdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold font-display text-foreground">Audit Management</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage statutory audit procedures, team assignments, and sign-offs</p>
      </div>

      <Tabs defaultValue="statutory" className="w-full">
        <TabsList className="bg-muted/50 border border-border p-1 rounded-xl mb-6 flex flex-wrap gap-1">
          <TabsTrigger value="statutory" className="data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-lg text-xs sm:text-sm px-3 sm:px-4">
            <ClipboardCheck className="w-4 h-4 mr-1.5" /> Statutory Audit
          </TabsTrigger>
          <TabsTrigger value="procedures" className="data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-lg text-xs sm:text-sm px-3 sm:px-4">
            <Edit2 className="w-4 h-4 mr-1.5" /> Audit Procedures
          </TabsTrigger>
          <TabsTrigger value="team" className="data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-lg text-xs sm:text-sm px-3 sm:px-4">
            <Users className="w-4 h-4 mr-1.5" /> Team
          </TabsTrigger>
        </TabsList>

        {/* ==================== STATUTORY AUDIT TAB ==================== */}
        <TabsContent value="statutory">
          <div className="space-y-3">
            {procedures.map(proc => {
              const isExpanded = expandedProc === proc.id;
              const allSignsComplete = proc.signOff.staff === 'signed' && proc.signOff.senior === 'signed' && proc.signOff.teamLeader === 'signed';
              return (
                <div key={proc.id} className="bg-card border border-border rounded-xl overflow-hidden">
                  {/* Procedure Header */}
                  <button
                    onClick={() => setExpandedProc(isExpanded ? null : proc.id)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{proc.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{proc.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      {proc.locked && <Lock className="w-3.5 h-3.5 text-destructive" />}
                      {statusBadge(proc.locked ? 'locked' : proc.status)}
                    </div>
                  </button>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="border-t border-border">
                      {/* Sign-off Status Bar */}
                      <div className="flex flex-wrap gap-2 p-4 bg-muted/20">
                        {(['staff', 'senior', 'teamLeader'] as const).map(role => {
                          const label = role === 'teamLeader' ? 'Team Leader' : role === 'senior' ? 'Senior' : 'Staff';
                          const signed = proc.signOff[role] === 'signed';
                          return (
                            <div key={role} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${signed ? 'bg-accent/10 text-accent border-accent/20' : 'bg-muted text-muted-foreground border-border'}`}>
                              {signed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                              {label} (S{role === 'staff' ? '' : role === 'senior' ? 'r' : ''}{role === 'teamLeader' ? 'TL' : ''})
                            </div>
                          );
                        })}
                      </div>

                      {/* Sub Procedures */}
                      <div className="divide-y divide-border">
                        {proc.subProcedures.map(sp => {
                          const doneByMember = getMember(sp.doneBy.memberId);
                          const checkedByMember = getMember(sp.checkedBy.memberId);
                          return (
                            <div key={sp.id} className="p-4 space-y-3">
                              <p className="text-sm text-foreground font-medium">{sp.description}</p>

                              <div className="flex flex-wrap gap-3">
                                {/* Done By */}
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-muted-foreground">Done by:</span>
                                  {sp.doneBy.status === 'signed' ? (
                                    <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20 text-xs">{doneByMember?.name || 'Assigned'} ✓</Badge>
                                  ) : (
                                    <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => !proc.locked && handleSignSubProc(proc.id, sp.id, 'doneBy')} disabled={proc.locked}>
                                      Sign as Done
                                    </Button>
                                  )}
                                </div>
                                {/* Checked By */}
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-muted-foreground">Checked by:</span>
                                  {sp.checkedBy.status === 'signed' ? (
                                    <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20 text-xs">{checkedByMember?.name || 'Assigned'} ✓</Badge>
                                  ) : (
                                    <Button size="sm" variant="outline" className="h-7 text-xs"
                                      onClick={() => !proc.locked && sp.doneBy.status === 'signed' && handleSignSubProc(proc.id, sp.id, 'checkedBy')}
                                      disabled={proc.locked || sp.doneBy.status !== 'signed'}>
                                      Sign as Checked
                                    </Button>
                                  )}
                                </div>
                              </div>

                              {/* Files */}
                              <div className="flex flex-wrap items-center gap-2">
                                {sp.files.map((f, i) => (
                                  <Badge key={i} variant="secondary" className="text-xs gap-1">
                                    <Eye className="w-3 h-3" /> {f.name}
                                  </Badge>
                                ))}
                                {!proc.locked && (
                                  <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground" onClick={() => handleFileUpload(proc.id, sp.id)}>
                                    <Upload className="w-3 h-3 mr-1" /> Upload
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Actions */}
                      {isTeamLeader && !proc.locked && (
                        <div className="flex flex-wrap gap-2 p-4 bg-muted/10 border-t border-border">
                          {proc.signOff.staff === 'signed' && proc.signOff.senior === 'signed' && proc.signOff.teamLeader !== 'signed' && (
                            <Button size="sm" onClick={() => handleSignOff(proc.id)} className="text-xs">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Sign Off
                            </Button>
                          )}
                          {allSignsComplete && (
                            <Button size="sm" variant="destructive" onClick={() => handleLock(proc.id)} className="text-xs">
                              <Lock className="w-3.5 h-3.5 mr-1" /> Lock Procedure
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* ==================== AUDIT PROCEDURES TAB ==================== */}
        <TabsContent value="procedures">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">Manage audit procedures and sub-procedures. {!isTeamLeader && <span className="text-destructive">(View only — Team Leader access required)</span>}</p>
            {isTeamLeader && (
              <Button size="sm" onClick={() => setShowAddProcedure(true)}>
                <Plus className="w-4 h-4 mr-1" /> Add Procedure
              </Button>
            )}
          </div>

          <div className="space-y-2">
            {procedures.map(proc => (
              <div
                key={proc.id}
                draggable={isTeamLeader && !proc.locked}
                onDragStart={() => handleDragStart(proc.id)}
                onDragOver={(e) => handleDragOver(e, proc.id)}
                onDragEnd={handleDragEnd}
                className={`bg-card border border-border rounded-xl overflow-hidden transition-opacity ${draggedId === proc.id ? 'opacity-50' : ''}`}
              >
                <div className="flex items-center gap-3 p-4">
                  {isTeamLeader && !proc.locked && <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-foreground">{proc.order}. {proc.name}</p>
                      {statusBadge(proc.locked ? 'locked' : proc.status)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{proc.description}</p>
                  </div>
                  {isTeamLeader && !proc.locked && (
                    <div className="flex gap-1 shrink-0">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setEditingDesc({ id: proc.id, type: 'proc', desc: proc.description })}>
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => { setShowAddSubProc(proc.id); setNewSubDesc(''); }}>
                        <Plus className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  )}
                </div>

                {/* Sub-procedures list */}
                {proc.subProcedures.length > 0 && (
                  <div className="border-t border-border divide-y divide-border">
                    {proc.subProcedures.map((sp, idx) => (
                      <div key={sp.id} className="flex items-center gap-3 px-4 py-3 pl-10 sm:pl-14">
                        <span className="text-xs text-muted-foreground shrink-0">{proc.order}.{idx + 1}</span>
                        <p className="text-xs text-foreground flex-1 min-w-0">{sp.description}</p>
                        {isTeamLeader && !proc.locked && (
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 shrink-0" onClick={() => setEditingDesc({ id: sp.id, type: 'sub', desc: sp.description })}>
                            <Edit2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Add Procedure Dialog */}
          <Dialog open={showAddProcedure} onOpenChange={setShowAddProcedure}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>Add New Procedure</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <Input placeholder="Procedure name" value={newProcName} onChange={e => setNewProcName(e.target.value)} />
                <Textarea placeholder="Description" value={newProcDesc} onChange={e => setNewProcDesc(e.target.value)} />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddProcedure(false)}>Cancel</Button>
                <Button onClick={handleAddProcedure}>Add</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Add Sub-Procedure Dialog */}
          <Dialog open={!!showAddSubProc} onOpenChange={() => setShowAddSubProc(null)}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>Add Sub-Procedure</DialogTitle></DialogHeader>
              <Textarea placeholder="Sub-procedure description" value={newSubDesc} onChange={e => setNewSubDesc(e.target.value)} />
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddSubProc(null)}>Cancel</Button>
                <Button onClick={() => showAddSubProc && handleAddSubProcedure(showAddSubProc)}>Add</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Edit Description Dialog */}
          <Dialog open={!!editingDesc} onOpenChange={() => setEditingDesc(null)}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>Edit Description</DialogTitle></DialogHeader>
              <Textarea value={editingDesc?.desc || ''} onChange={e => editingDesc && setEditingDesc({ ...editingDesc, desc: e.target.value })} />
              <DialogFooter>
                <Button variant="outline" onClick={() => setEditingDesc(null)}>Cancel</Button>
                <Button onClick={handleSaveDesc}>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* ==================== TEAM TAB ==================== */}
        <TabsContent value="team">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">Manage audit team members and role assignments</p>
            {isTeamLeader && (
              <Button size="sm" onClick={() => setShowAddMember(true)}>
                <Plus className="w-4 h-4 mr-1" /> Add Member
              </Button>
            )}
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="data-table w-full">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>User ID</th>
                    <th>Email</th>
                    <th>Role</th>
                    {isTeamLeader && <th className="text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {team.map(m => (
                    <tr key={m.id}>
                      <td className="font-medium text-foreground">{m.name}</td>
                      <td><code className="text-xs bg-muted px-1.5 py-0.5 rounded">{m.userId}</code></td>
                      <td className="text-muted-foreground">{m.email}</td>
                      <td>
                        <Badge variant="outline" className={`gap-1 ${roleBadgeClass(m.role)}`}>
                          {roleIcon(m.role)} {m.role}
                        </Badge>
                      </td>
                      {isTeamLeader && (
                        <td className="text-right">
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => handleRemoveMember(m.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Member Dialog */}
          <Dialog open={showAddMember} onOpenChange={setShowAddMember}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>Add Team Member</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <Input placeholder="Full name" value={newMember.name} onChange={e => setNewMember({ ...newMember, name: e.target.value })} />
                <Input placeholder="Email" type="email" value={newMember.email} onChange={e => setNewMember({ ...newMember, email: e.target.value })} />
                <select
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  value={newMember.role}
                  onChange={e => setNewMember({ ...newMember, role: e.target.value as Role })}
                >
                  <option value="Staff">Staff (S)</option>
                  <option value="Senior">Senior (Sr)</option>
                  <option value="Team Leader">Team Leader (TL)</option>
                </select>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddMember(false)}>Cancel</Button>
                <Button onClick={handleAddMember}>Add Member</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>
    </HostAdminLayout>
  );
};

export default HostAuditPage;
