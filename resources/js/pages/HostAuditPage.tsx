import { useState, useEffect } from 'react';
import HostAdminLayout from '@/components/HostAdminLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import {
  Plus, Edit2, Lock, Unlock, Eye, CheckCircle2, Circle, Upload, Trash2,
  ChevronDown, ChevronRight, GripVertical, UserPlus, FileText, Shield,
  Check, X, MoreHorizontal, Users, ClipboardList, Settings2
} from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';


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
  user_id: string;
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
];

const initialProcedures: AuditProcedure[] = [
];

const CURRENT_USER_ROLE: Role = 'Team Leader';
const CURRENT_USER_ID = 't1';

const HostAuditPage = () => {
  const { toast } = useToast();
  const isTeamLeader = CURRENT_USER_ROLE === 'Team Leader';

  const [team, setTeam] = useState<TeamMember[]>(initialTeam);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMember, setNewMember] = useState({ name: '', email: '', role: 'Staff' as Role });

  const [procedures, setProcedures] = useState<AuditProcedure[]>(initialProcedures);
  const [expandedProc, setExpandedProc] = useState<string | null>('p1');
  const [showAddProcedure, setShowAddProcedure] = useState(false);
  const [showAddSubProc, setShowAddSubProc] = useState<string | null>(null);
  const [editingDesc, setEditingDesc] = useState<{ id: string; type: 'proc' | 'sub'; desc: string } | null>(null);
  const [newProcName, setNewProcName] = useState('');
  const [newProcDesc, setNewProcDesc] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [user, setUser] = useState(null);
     const navigate = useNavigate();

  const getMember = (id: string) =>
    team.find(m => m.user_id === id); // Use user_id consistently



  useEffect(() => {
        const checkSession = async () => {
          try {
            const response = await axios.get("/api/host-check-session", { withCredentials: true });
            if (response.data.logged_in) {
              setUser(response.data.user);
              navigate("/host-admin");
            }
          } catch (error) {
            console.error("Session check failed:", error);
          }
        };
    
        checkSession();
      }, [navigate]);


  // Handlers
 const handleAddMember = async () => {
  // 1️⃣ Basic validation
  if (!newMember.name?.trim() || !newMember.email?.trim()) {
    toast({
      title: 'Validation Error',
      description: 'Name and email are required.',
      variant: 'destructive',
    });
    return;
  }

  try {
    // 2️⃣ Get token from localStorage (if using token auth)
    const token = localStorage.getItem('token');

    // 3️⃣ Send POST request with token or withCredentials for Sanctum cookie
    const res = await axios.post(
      '/api/team-members',
      newMember,
      token
        ? {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        : { withCredentials: true, headers: { 'Content-Type': 'application/json' } }
    );

    // 4️⃣ Extract backend response
    const data = res.data.data || res.data;

    // 5️⃣ Update state
    setTeam(prev => [...prev, data]);
    setNewMember({ name: '', email: '', role: 'Staff' });
    setShowAddMember(false);

    // 6️⃣ Success toast
    toast({
      title: 'Member Added',
      description: `${data.name} added as ${data.role || 'Staff'}`,
      variant: 'default',
    });
  } catch (error: any) {
    console.error('Add Team Member Error:', error);

    toast({
      title: 'Error',
      description: error.response?.data?.message || 'Could not add member',
      variant: 'destructive',
    });
  }
};

  useEffect(() => {
  const fetchTeam = async () => {
    try {
      // ✅ Get token if using token-based auth
      const token = localStorage.getItem('token');

      // ✅ Fetch with token or withCredentials for Sanctum cookie
      const res = await axios.get('/api/team-members', token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : { withCredentials: true }
      );

      // ✅ Extract data safely
      const data = res.data.data || res.data;

      console.log('Fetched team members:', data);
      setTeam(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error('Fetch team members error:', error);

      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to load team members',
        variant: 'destructive',
      });
    }
  };

  fetchTeam();
}, []);



 const handleRemoveMember = async (id: string) => {
  try {
    // ✅ Get token if using token-based auth
    const token = localStorage.getItem('token');

    // ✅ Send DELETE request with token or withCredentials for Sanctum cookie
    await axios.delete(`/api/team-members/${id}`, token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : { withCredentials: true }
    );

    // ✅ Update local state safely
    setTeam(prev => prev.filter(m => m.id !== id));

    toast({
      title: 'Member Removed',
      description: 'Team member has been removed successfully',
      variant: 'default',
    });
  } catch (error: any) {
    console.error('Remove Team Member Error:', error);

    toast({
      title: 'Error',
      description: error.response?.data?.message || 'Failed to remove member',
      variant: 'destructive',
    });
  }
};



  const handleAddProcedure = async () => {
  if (!newProcName.trim()) {
    toast({ title: 'Procedure name is required', variant: 'destructive' });
    return;
  }

  try {
    // ✅ Prepare payload
    const payload = {
      name: newProcName,
      description: newProcDesc || '',
      order: procedures.length + 1,
      status: 'pending',
      locked: false,
      subProcedures: [],
      signOff: { staff: 'pending', senior: 'pending', teamLeader: 'pending' },
    };

    // ✅ Get token if using token-based auth
    const token = localStorage.getItem('token');

    // ✅ Send POST request with token or withCredentials for Sanctum
    const res = await axios.post('/api/procedures', payload, token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : { withCredentials: true }
    );

    // ✅ Update state with backend response
    setProcedures(prev => [...prev, res.data]);

    // ✅ Reset form & close modal
    setNewProcName('');
    setNewProcDesc('');
    setShowAddProcedure(false);

    toast({ title: 'Procedure Added', description: 'Procedure created successfully' });
  } catch (error: any) {
    console.error('Add Procedure Error:', error);

    toast({
      title: 'Error',
      description: error.response?.data?.message || 'Failed to add procedure',
      variant: 'destructive',
    });
  }
};

 useEffect(() => {
  if (!team || team.length === 0) return;

  const fetchProcedures = async () => {
    try {
      const token = localStorage.getItem('token');
      const config: any = token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : { withCredentials: true };

      const res = await axios.get('/api/procedures', config);

      // If backend returns { success: true, data: [...] }
      const procedures = res.data?.data || res.data || [];

      const normalized = procedures.map((p: any) => {
        let signOff = { staff: 'pending', senior: 'pending', teamLeader: 'pending' };
        if (p.sign_off) {
          if (typeof p.sign_off === 'string') {
            try { signOff = JSON.parse(p.sign_off); } catch {}
          } else {
            signOff = p.sign_off;
          }
        }

        const subProcedures = (p.sub_procedures || []).map((sp: any) => {
          const doneId = sp.done_by?.member_id || sp.done_by?.memberId || '';
          const checkedId = sp.checked_by?.member_id || sp.checked_by?.memberId || '';

          const doneByMember = team.find(m => m.user_id === doneId || m.id === doneId);
          const checkedByMember = team.find(m => m.user_id === checkedId || m.id === checkedId);

          return {
            ...sp,
            doneBy: {
              memberId: doneId,
              name: doneByMember?.name || 'Unknown',
              status: sp.done_by?.status || 'pending',
            },
            checkedBy: {
              memberId: checkedId,
              name: checkedByMember?.name || 'Unknown',
              status: sp.checked_by?.status || 'pending',
            },
          };
        });

        return { ...p, signOff, subProcedures };
      });

      console.log('✅ Normalized Procedures:', normalized);
      setProcedures(normalized);
    } catch (err: any) {
      console.error('Failed to fetch procedures:', err);
      toast({
        title: 'Error',
        description: err.response?.data?.message || 'Could not load procedures',
        variant: 'destructive',
      });
    }
  };

  fetchProcedures();
}, [team]);

 const handleAddSubProcedure = async (procId: string) => {
  try {
    // 1️⃣ Find the procedure
    const procedure = procedures.find(p => Number(p.id) === Number(procId));
    if (!procedure) {
      console.error('Procedure not found for ID:', procId, procedures);
      toast({
        title: 'Error',
        description: 'Procedure not found',
        variant: 'destructive',
      });
      return;
    }

    // 2️⃣ Prepare payload
    const payload = {
      procedure_id: procedure.id,
      description: newSubDesc,
      done_by: { member_id: '', status: 'pending' },
      checked_by: { member_id: '', status: 'pending' },
      files: [],
    };

    // 3️⃣ Call API (add token or credentials for auth)
    const token = localStorage.getItem('token'); // if using Bearer token
    const res = await axios.post('/api/sub-procedures', payload, token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : { withCredentials: true } // fallback for Sanctum
    );

    const newSubProc = res.data;

    // 4️⃣ Update state immutably
    setProcedures(prev =>
      prev.map(p =>
        p.id === procedure.id
          ? { ...p, subProcedures: [...(p.subProcedures || []), newSubProc] }
          : p
      )
    );

    // 5️⃣ Reset form & UI state
    setNewSubDesc('');
    setShowAddSubProc(null);

    toast({ title: 'Sub-Procedure Added' });
  } catch (err: any) {
    console.error('Failed to add sub-procedure:', err);
    toast({
      title: 'Error',
      description: err.response?.data?.message || 'Failed to add sub-procedure',
      variant: 'destructive',
    });
  }
};


  const handleSaveDesc = async () => {
  if (!editingDesc) return;

  try {
    if (editingDesc.type === 'proc') {
      // ✅ Update backend procedure description
      const token = localStorage.getItem('token'); // for Bearer auth
      const res = await axios.put(
        `/api/procedures/${editingDesc.id}`,
        { description: editingDesc.desc },
        token ? { headers: { Authorization: `Bearer ${token}` } } : { withCredentials: true }
      );

      const updatedDesc = res.data.description;

      // ✅ Update local state immutably
      setProcedures(prev =>
        prev.map(p =>
          p.id === editingDesc.id ? { ...p, description: updatedDesc } : p
        )
      );
    } else {
      // ✅ Update backend sub-procedure description
      const parentProc = procedures.find(p =>
        p.subProcedures?.some(sp => sp.id === editingDesc.id)
      );

      if (!parentProc) {
        console.warn('Parent procedure not found for sub-procedure ID:', editingDesc.id);
        toast({
          title: 'Error',
          description: 'Parent procedure not found',
          variant: 'destructive',
        });
        return;
      }

      const token = localStorage.getItem('token');
      const res = await axios.put(
        `/api/sub-procedures/${editingDesc.id}`,
        { description: editingDesc.desc },
        token ? { headers: { Authorization: `Bearer ${token}` } } : { withCredentials: true }
      );

      const updatedSubDesc = res.data.description;

      // ✅ Update local state immutably
      setProcedures(prev =>
        prev.map(p =>
          p.id === parentProc.id
            ? {
                ...p,
                subProcedures: p.subProcedures.map(sp =>
                  sp.id === editingDesc.id
                    ? { ...sp, description: updatedSubDesc }
                    : sp
                ),
              }
            : p
        )
      );
    }

    setEditingDesc(null);
    toast({ title: 'Description Updated' });
  } catch (err: any) {
    console.error('Failed to update description:', err);
    toast({
      title: 'Error',
      description: err.response?.data?.message || 'Could not update description',
      variant: 'destructive',
    });
  }
};

 const handleSignSubProc = async (
  procId: string,
  subId: string,
  field: 'doneBy' | 'checkedBy'
) => {
  try {
    // 1️⃣ Get token from localStorage
    const token = localStorage.getItem('token');
    if (!token) throw new Error('No auth token found');

    const axiosConfig = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    };

    // 2️⃣ Fetch Team Leader info dynamically
    const leaderResponse = await axios.get('/api/team-leader', axiosConfig);
    const teamLeaderId = leaderResponse.data.user_id ?? leaderResponse.data.id;
    const teamLeaderName = leaderResponse.data.name ?? 'Team Leader';

    if (!procedures?.length) return;

    // 3️⃣ Find procedure and sub-procedure
    const procedure = procedures.find(p => p.id === procId);
    if (!procedure) return;

    const subProc = procedure.subProcedures?.find(sp => sp.id === subId);
    if (!subProc) return;

    // 4️⃣ Update local sub-procedure
    const updatedSubProc = {
      ...subProc,
      [field]: { memberId: teamLeaderId, status: 'signed' as SignStatus },
    };

    const updatedSubProcedures = procedure.subProcedures.map(sp =>
      sp.id === subId ? updatedSubProc : sp
    );

    // 5️⃣ Check overall sign-offs
    const allDone = updatedSubProcedures.every(sp => sp.doneBy?.status === 'signed');
    const allChecked = updatedSubProcedures.every(sp => sp.checkedBy?.status === 'signed');

    const updatedProcedure = {
      ...procedure,
      subProcedures: updatedSubProcedures,
      signOff: {
        staff: allDone ? 'signed' : procedure.signOff?.staff ?? 'pending',
        senior: allChecked ? 'signed' : procedure.signOff?.senior ?? 'pending',
        teamLeader: procedure.signOff?.teamLeader ?? 'pending',
      },
      status:
        allDone && allChecked && procedure.signOff?.teamLeader === 'signed'
          ? 'completed'
          : allDone || allChecked
          ? 'in-progress'
          : procedure.status,
    };

    // 6️⃣ Update frontend state immutably
    setProcedures(prev => prev.map(p => (p.id === procId ? updatedProcedure : p)));

    // 7️⃣ Send sign-off to backend with token
    await axios.put(
      `/api/sub-procedures/${subId}/sign`,
      {
        field,
        member_id: teamLeaderId,
        status: 'signed',
      },
      axiosConfig
    );

    // 8️⃣ Show success toast
    toast({
      title: '📧 Notification Sent',
      description: `"${teamLeaderName}" has completed "${subProc.description}" and handed over to the next reviewer."`,
      variant: 'default',
    });
  } catch (error: any) {
    console.error('Sign sub-procedure error:', error);
    toast({
      title: 'Error',
      description: error?.response?.data?.error || error?.message || 'Failed to sign sub-procedure',
      variant: 'destructive',
    });
  }
};

const handleSignOff = async (procId: string) => {
  // ✅ Only team leaders can sign off
  if (!isTeamLeader) return;

  try {
    // 1️⃣ Get token from localStorage
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Authentication token not found');

    // 2️⃣ Send PUT request with Authorization header
    const res = await axios.put(
      `/api/procedures/${procId}/sign-off`,
      {},
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // 3️⃣ Update frontend state
    setProcedures(prev =>
      prev.map(proc =>
        proc.id === procId
          ? {
              ...proc,
              signOff: res.data.sign_off,
              status: res.data.status,
            }
          : proc
      )
    );

    // 4️⃣ Success toast
    toast({
      title: 'Signed Off',
      description: 'Procedure signed off by Team Leader.',
      variant: 'default',
    });
  } catch (error: any) {
    console.error('Sign off error:', error);
    toast({
      title: 'Error',
      description:
        error?.response?.data?.message || error.message || 'Failed to sign off',
      variant: 'destructive',
    });
  }
};


 const handleLock = async (procId: string) => {
  // ✅ Only Team Leader can lock
  if (!isTeamLeader) return;

  // ✅ Find procedure locally
  const proc = procedures.find(p => p.id === procId);
  if (!proc) return;

  // ✅ Check if all sign-offs are completed
  if (
    proc.signOff.staff !== 'signed' ||
    proc.signOff.senior !== 'signed' ||
    proc.signOff.teamLeader !== 'signed'
  ) {
    toast({
      title: 'Cannot Lock',
      description: 'All three sign-offs must be completed before locking.',
      variant: 'destructive',
    });
    return;
  }

  try {
    // 1️⃣ Get token from localStorage
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Authentication token not found');

    // 2️⃣ Call backend to lock the procedure with Authorization header
    const res = await axios.put(
      `/api/procedures/${procId}/lock`,
      {},
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // 3️⃣ Update frontend state with backend response
    setProcedures(prev =>
      prev.map(p =>
        p.id === procId ? { ...p, locked: true, status: 'locked' } : p
      )
    );

    // 4️⃣ Success toast
    toast({
      title: '🔒 Procedure Locked',
      description: res.data.message || 'Files are now view-only.',
      variant: 'default',
    });
  } catch (error: any) {
    console.error('Lock procedure error:', error);
    toast({
      title: 'Error',
      description:
        error?.response?.data?.error || error?.message || 'Failed to lock procedure',
      variant: 'destructive',
    });
  }
};

const handleFileUpload = async (procId: string, subId: string) => {
  try {
    const token = localStorage.getItem('token'); // ✅ get token from localStorage
    if (!token) throw new Error('Authentication token not found');

    const fileName = `Upload_${Date.now()}.pdf`;
    const newFile = {
      name: fileName,
      type: 'pdf',
      uploadedAt: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    };

    // 1️⃣ Send PUT request with Authorization header
    await axios.put(
      `/api/sub-procedures/${subId}/files`,
      { file: newFile },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // 2️⃣ Update frontend state safely
    setProcedures(prev =>
      prev.map(proc =>
        proc.id === procId
          ? {
              ...proc,
              subProcedures: proc.subProcedures.map(subProc =>
                subProc.id === subId
                  ? {
                      ...subProc,
                      files: Array.isArray(subProc.files)
                        ? [...subProc.files, newFile]
                        : [newFile],
                    }
                  : subProc
              ),
            }
          : proc
      )
    );

    // 3️⃣ Success toast
    toast({
      title: 'File Uploaded',
      description: `${fileName} uploaded successfully`,
      variant: 'default',
    });
  } catch (error: any) {
    console.error('File upload error:', error);
    toast({
      title: 'Error',
      description:
        error?.response?.data?.message || error.message || 'Failed to upload file',
      variant: 'destructive',
    });
  }
};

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

  // Stats
  const totalProcs = procedures.length;
  const completedProcs = procedures.filter(p => p.status === 'completed' || p.locked).length;
  const lockedProcs = procedures.filter(p => p.locked).length;
  const progressPercent = totalProcs > 0 ? Math.round((completedProcs / totalProcs) * 100) : 0;

  const getStatusColor = (status: ProcedureStatus) => {
    switch (status) {
      case 'locked': return 'bg-muted text-muted-foreground';
      case 'completed': return 'bg-primary/10 text-primary';
      case 'in-progress': return 'bg-accent/10 text-accent-foreground';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getRoleColor = (role: Role) => {
    switch (role) {
      case 'Team Leader': return 'bg-primary/10 text-primary border-primary/20';
      case 'Senior': return 'bg-accent/10 text-accent-foreground border-accent/20';
      default: return 'bg-secondary text-secondary-foreground border-border';
    }
  };

  return (
    <HostAdminLayout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-foreground">Audit Management</h1>
        <p className="text-sm text-muted-foreground">Procedures, sign-offs & team</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Card className="border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Total</p>
            <p className="text-2xl font-bold text-foreground">{totalProcs}</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Completed</p>
            <p className="text-2xl font-bold text-primary">{completedProcs}</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Locked</p>
            <p className="text-2xl font-bold text-foreground">{lockedProcs}</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Progress</p>
            <p className="text-2xl font-bold text-foreground">{progressPercent}%</p>
            <Progress value={progressPercent} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="statutory" className="w-full">
        <TabsList className="w-full justify-start bg-muted/40 border border-border rounded-lg p-1 mb-5">
          <TabsTrigger value="statutory" className="rounded-md text-xs sm:text-sm gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <ClipboardList className="w-4 h-4" /> Statutory Audit
          </TabsTrigger>
          <TabsTrigger value="procedures" className="rounded-md text-xs sm:text-sm gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Settings2 className="w-4 h-4" /> Procedures
          </TabsTrigger>
          <TabsTrigger value="team" className="rounded-md text-xs sm:text-sm gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Users className="w-4 h-4" /> Team
          </TabsTrigger>
        </TabsList>

        {/* ========== STATUTORY AUDIT TAB ========== */}
        <TabsContent value="statutory" className="space-y-3 mt-0">
          {procedures.map(proc => {
            const isExpanded = expandedProc === proc.id;
            const signCount = [
              proc.signOff?.staff,
              proc.signOff?.senior,
              proc.signOff?.teamLeader
            ].filter(s => s === 'signed').length;
            const allSignsComplete = signCount === 3;

            return (
              <Card key={proc.id} className={`border-border overflow-hidden ${proc.locked ? 'opacity-75' : ''}`}>
                {/* Header */}
                <button
                  onClick={() => setExpandedProc(isExpanded ? null : proc.id)}
                  className="w-full flex items-center gap-3 p-4 text-left hover:bg-muted/20 transition-colors"
                >
                  {isExpanded
                    ? <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                    : <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  }
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{proc.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">{proc.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {proc.locked && <Lock className="w-3.5 h-3.5 text-muted-foreground" />}
                    <Badge variant="secondary" className={`text-[10px] ${getStatusColor(proc.locked ? 'locked' : proc.status)}`}>
                      {proc.locked ? 'Locked' : proc.status === 'in-progress' ? 'In Progress' : proc.status === 'completed' ? 'Completed' : 'Pending'}
                    </Badge>
                    {/* Mini sign-off dots */}
                    <div className="flex gap-0.5">
                      {[proc.signOff?.staff, proc.signOff?.senior, proc.signOff?.teamLeader].map((s, i) => (
                        <div
                          key={i}
                          className={`w-2 h-2 rounded-full ${s === 'signed' ? 'bg-primary' : 'bg-border'}`}
                        />
                      ))}
                    </div>
                  </div>
                </button>

                {/* Expanded */}
                {isExpanded && (
                  <div className="border-t border-border">
                    {/* Sign-off row */}
                    <div className="flex items-center gap-4 px-4 py-3 bg-muted/10 text-xs">
                      <span className="text-muted-foreground">Sign-offs:</span>
                      {([
                        { key: 'staff' as const, label: 'Staff' },
                        { key: 'senior' as const, label: 'Senior' },
                        { key: 'teamLeader' as const, label: 'Team Leader' },
                      ]).map(({ key, label }) => (
                        <span key={key} className="flex items-center gap-1">
                          {proc.signOff?.[key] === 'signed'
                            ? <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                            : <Circle className="w-3.5 h-3.5 text-border" />
                          }
                          <span className={proc.signOff?.[key] === 'signed'
                            ? 'text-foreground font-medium'
                            : 'text-muted-foreground'}>                            {label}

                          </span>
                        </span>
                      ))}
                    </div>

                    {/* Sub Procedures */}
                    {proc.subProcedures.map((sp, idx) => {
                      const doneByMember = getMember(sp.doneBy?.memberId);
                      const checkedByMember = getMember(sp.checkedBy?.memberId);
                      return (
                        <div key={sp.id} className="px-4 py-3 border-t border-border/50">
                          <div className="flex items-start gap-3">
                            <span className="text-xs text-muted-foreground mt-0.5 shrink-0">{idx + 1}.</span>
                            <div className="flex-1 min-w-0 space-y-2">
                              <p className="text-sm text-foreground">{sp.description}</p>

                              {/* Done / Checked row */}
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-muted-foreground">Done:</span>
                                  {sp.doneBy?.status === 'signed' ? (
                                    <span className="flex items-center gap-1 text-primary font-medium">
                                      <Check className="w-3 h-3" /> {doneByMember?.name || 'Signed'}
                                    </span>
                                  ) : (
                                    <Button size="sm" variant="outline" className="h-6 text-[11px] px-2" onClick={() => !proc.locked && handleSignSubProc(proc.id, sp.id, 'doneBy')} disabled={proc.locked}>
                                      Sign
                                    </Button>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-muted-foreground">Checked:</span>
                                  {sp.checkedBy?.status === 'signed' ? (
                                    <span className="flex items-center gap-1 text-primary font-medium">
                                      <Check className="w-3 h-3" /> {checkedByMember?.name || 'Signed'}
                                    </span>
                                  ) : (
                                    <Button size="sm" variant="outline" className="h-6 text-[11px] px-2"
                                      onClick={() => !proc.locked && sp.doneBy.status === 'signed' && handleSignSubProc(proc.id, sp.id, 'checkedBy')}
                                      disabled={proc.locked || sp.doneBy?.status !== 'signed'}>
                                      Sign
                                    </Button>
                                  )}
                                </div>
                              </div>
                              {/* Files */}
                              {(sp.files.length > 0 || !proc.locked) && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {/* Existing uploaded files */}
                                  {sp.files.map((f, i) => (
                                    <span
                                      key={i}
                                      className="inline-flex items-center gap-1 text-[11px] bg-muted px-2 py-0.5 rounded text-muted-foreground"
                                    >
                                      <FileText className="w-3 h-3" /> {f.name}
                                    </span>
                                  ))}

                                  {/* Upload button */}
                                  {!proc.locked && (
                                    <label className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors px-2 py-0.5 rounded border border-dashed border-border hover:border-foreground/30 cursor-pointer">
                                      <Upload className="w-3 h-3" /> Upload
                                      <input
                                        type="file"
                                        className="hidden"
                                        onChange={e => {
                                          if (e.target.files?.[0]) {
                                            handleFileUpload(proc.id, sp.id, e.target.files[0]);
                                            e.target.value = ''; // Reset to allow re-upload of same file
                                          }
                                        }}
                                      />
                                    </label>
                                  )}
                                </div>
                              )}

                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* TL Actions */}
                    {isTeamLeader && !proc.locked && (
                      <div className="flex gap-2 p-3 border-t border-border bg-muted/5">
                        {proc.signOff?.staff === 'signed' &&
                          proc.signOff?.senior === 'signed' &&
                          proc.signOff?.teamLeader !== 'signed' && (
                            <Button size="sm" onClick={() => handleSignOff(proc.id)} className="h-8 text-xs gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Sign Off
                            </Button>
                          )}
                        {allSignsComplete && (
                          <Button size="sm" variant="destructive" onClick={() => handleLock(proc.id)} className="h-8 text-xs gap-1">
                            <Lock className="w-3.5 h-3.5" /> Lock
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </TabsContent>

        {/* ========== PROCEDURES TAB ========== */}
        <TabsContent value="procedures" className="mt-0">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs text-muted-foreground">
              {isTeamLeader ? 'Drag to reorder. Click edit to modify.' : 'View only — Team Leader access required.'}
            </p>
            {isTeamLeader && (
              <Button size="sm" onClick={() => setShowAddProcedure(true)} className="h-8 text-xs gap-1">
                <Plus className="w-3.5 h-3.5" /> Add
              </Button>
            )}
          </div>

          <div className="space-y-2">
            {procedures.map(proc => (
              <Card
                key={proc.id}
                draggable={isTeamLeader && !proc.locked}
                onDragStart={() => handleDragStart(proc.id)}
                onDragOver={(e) => handleDragOver(e, proc.id)}
                onDragEnd={handleDragEnd}
                className={`border-border transition-opacity ${draggedId === proc.id ? 'opacity-40' : ''}`}
              >
                <div className="p-3">
                  <div className="flex items-center gap-2">
                    {isTeamLeader && !proc.locked && <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{proc.order}.</span>
                        <span className="text-sm font-medium text-foreground truncate">{proc.name}</span>
                        <Badge variant="secondary" className={`text-[10px] ${getStatusColor(proc.locked ? 'locked' : proc.status)}`}>
                          {proc.locked ? 'Locked' : proc.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 ml-5">{proc.description}</p>
                    </div>
                    {isTeamLeader && !proc.locked && (
                      <div className="flex gap-1 shrink-0">
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditingDesc({ id: proc.id, type: 'proc', desc: proc.description })}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => { setShowAddSubProc(proc.id); setNewSubDesc(''); }}>
                          <Plus className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Sub-procedures */}
                  {proc.subProcedures?.length > 0 && (
                    <div className="mt-2 ml-5 space-y-1">
                      {proc.subProcedures.map((sp, idx) => (
                        <div key={sp.id} className="flex items-center gap-2 text-xs text-muted-foreground py-1 pl-2 border-l-2 border-border">
                          <span>{proc.order}.{idx + 1}</span>
                          <span className="flex-1 text-foreground/80">{sp.description}</span>
                          {isTeamLeader && !proc.locked && (
                            <Button size="sm" variant="ghost" className="h-6 w-6 p-0 shrink-0" onClick={() => setEditingDesc({ id: sp.id, type: 'sub', desc: sp.description })}>
                              <Edit2 className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ========== TEAM TAB ========== */}
        <TabsContent value="team" className="mt-0">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs text-muted-foreground">Manage team members & roles</p>
            {isTeamLeader && (
              <Button size="sm" onClick={() => setShowAddMember(true)} className="h-8 text-xs gap-1">
                <UserPlus className="w-3.5 h-3.5" /> Add Member
              </Button>
            )}
          </div>

          <div className="space-y-2">
            {team.map(m => (
              <Card key={m.id} className="border-border">
                <CardContent className="p-3 flex items-center gap-3">
                  {/* Avatar circle */}
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-semibold shrink-0">
                    {m.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-foreground truncate">{m.name}</p>
                      <Badge variant="outline" className={`text-[10px] ${getRoleColor(m.role)}`}>{m.role}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <span>{m.email}</span>
                      <span>·</span>
                      <code className="bg-muted px-1 py-0.5 rounded text-[10px]">{m.user_id}</code>
                    </div>
                  </div>
                  {isTeamLeader && (
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive shrink-0" onClick={() => handleRemoveMember(m.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* ===== DIALOGS ===== */}

      {/* Add Procedure */}
      <Dialog open={showAddProcedure} onOpenChange={setShowAddProcedure}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Add Procedure</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Procedure name" value={newProcName} onChange={e => setNewProcName(e.target.value)} />
            <Textarea placeholder="Description" value={newProcDesc} onChange={e => setNewProcDesc(e.target.value)} rows={3} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddProcedure(false)}>Cancel</Button>
            <Button onClick={handleAddProcedure}>Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Sub-Procedure */}
      <Dialog open={!!showAddSubProc} onOpenChange={() => setShowAddSubProc(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Add Sub-Procedure</DialogTitle></DialogHeader>
          <Textarea placeholder="Description" value={newSubDesc} onChange={e => setNewSubDesc(e.target.value)} rows={3} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddSubProc(null)}>Cancel</Button>
            <Button onClick={() => showAddSubProc && handleAddSubProcedure(showAddSubProc)}>Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Description */}
      <Dialog open={!!editingDesc} onOpenChange={() => setEditingDesc(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Edit Description</DialogTitle></DialogHeader>
          <Textarea value={editingDesc?.desc || ''} onChange={e => editingDesc && setEditingDesc({ ...editingDesc, desc: e.target.value })} rows={3} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingDesc(null)}>Cancel</Button>
            <Button onClick={handleSaveDesc}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Member */}
      <Dialog open={showAddMember} onOpenChange={setShowAddMember}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Add Team Member</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Full name" value={newMember.name} onChange={e => setNewMember({ ...newMember, name: e.target.value })} />
            <Input placeholder="Email" type="email" value={newMember.email} onChange={e => setNewMember({ ...newMember, email: e.target.value })} />
            <div>
              <Label className="text-xs text-muted-foreground mb-2 block">Designation</Label>
              <RadioGroup
                value={newMember.role}
                onValueChange={(val) => setNewMember({ ...newMember, role: val as Role })}
                className="flex flex-col gap-2"
              >
                {([
                  { value: 'Staff', label: 'Staff (S)' },
                  { value: 'Senior', label: 'Senior (Sr)' },
                  { value: 'Team Leader', label: 'Team Leader (TL)' },
                ] as const).map(opt => (
                  <Label
                    key={opt.value}
                    htmlFor={`role-${opt.value}`}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border cursor-pointer transition-all ${newMember.role === opt.value
                        ? 'border-primary bg-primary/5 text-foreground shadow-sm'
                        : 'border-border bg-background text-muted-foreground hover:border-primary/30'
                      }`}
                  >
                    <RadioGroupItem value={opt.value} id={`role-${opt.value}`} />
                    <span className="text-sm">{opt.label}</span>
                  </Label>
                ))}
              </RadioGroup>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddMember(false)}>Cancel</Button>
            <Button onClick={handleAddMember}>Add Member</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </HostAdminLayout>
  );
};

export default HostAuditPage;
