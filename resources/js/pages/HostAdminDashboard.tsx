import { Users, CreditCard, HardDrive, Database, UserPlus, BarChart3, TrendingUp } from 'lucide-react';
import HostAdminLayout from '@/components/HostAdminLayout';
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from 'react-router-dom';
import { toast } from 'sonner';


interface User {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  firmName?: string;
  businessType?: string;
  businessDetails?: string;
  categories?: string[];
  documents?: { id: string; status: string }[];
  status?: string;
  createdAt?: string;
}

interface ManagedUser {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  firmName: string;
  businessType: string;
  businessDetails: string;
  additionalInfo: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
  password: string;
  documents: UserDocument[];
  categories: string[];
  sub_categories: string[];
}

interface UserDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
  year: number;
  status: 'Pending' | 'Verified' | 'Rejected';
  category?: string;
}


const mockUsers = [
  { id: 1, name: 'Rahul Sharma', email: 'rahul@solomon.com', role: 'Manager', status: 'Active', lastLogin: '1 hour ago' },
  { id: 2, name: 'Priya Patel', email: 'priya@solomon.com', role: 'Auditor', status: 'Active', lastLogin: '3 hours ago' },
  { id: 3, name: 'Amit Kumar', email: 'amit@solomon.com', role: 'Analyst', status: 'Inactive', lastLogin: '5 days ago' },
  { id: 4, name: 'Sneha Gupta', email: 'sneha@solomon.com', role: 'Manager', status: 'Active', lastLogin: '30 min ago' },
];


const HostAdminDashboard = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState<any | null>(null);
  const [currentHost, setCurrentHost] = useState(null);
  const [hosts, setHosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<ManagedUser[]>();


  const metrics = [
    { label: 'Total Users', value: users?.length || 0, icon: Users, color: 'text-primary' },
    { label: 'Subscription', value: user?.plan || 'Loading...', icon: CreditCard, color: 'text-success' },
    { label: 'Storage Used', value: '0', icon: HardDrive, color: 'text-warning' },
    { label: 'Data Records', value: '0', icon: Database, color: 'text-accent' },
  ];

  const limits = [
    { label: 'Users', used: 85, limit: 200 },
    { label: 'Storage', used: 2.1, limit: 10, unit: 'GB' },
    { label: 'API Calls (Monthly)', used: 45200, limit: 100000 },
  ];


  const formatFileSize = (bytes: string | number | null | undefined) => {
    const size = parseFloat(bytes as string); // ✅ safer than Number()

    if (!size || isNaN(size)) return '0 KB';

    if (size < 1024) return size + ' B';
    if (size < 1024 * 1024)
      return (size / 1024).toFixed(1) + ' KB';
    return (size / (1024 * 1024)).toFixed(1) + ' MB';
  };



  useEffect(() => {
    const fetchSession = async () => {
      try {
        const token = localStorage.getItem("token");
        console.log("Token:", token);

        const res = await axios.get("/api/host-admin/host-check-session", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true, // if needed
        });

        console.log("Session response:", res.data);
        if (res.data.logged_in) setUser(res.data.user);
      } catch (err) {
        console.error("Error fetching session:", err);
      }
    };

    fetchSession();
  }, []);


  useEffect(() => {
    if (hosts.length && user) {
      const found = hosts.find(
        (h) => h.appId === user.application_id
      );

      setCurrentHost(found);
    }
  }, [hosts, user]);


  const fetchUsers = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("No auth token found. Please log in.");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.get("/api/users", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      console.log("Raw API response:", res.data);

      // ✅ Handle Laravel response: { success: true, data: [...] }
      const usersArray: any[] = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data?.users)
          ? res.data.users
          : Array.isArray(res.data)
            ? res.data
            : [];

      console.log("Mapped users array:", usersArray);

      const formatted: ManagedUser[] = usersArray.map((u: any) => ({
        id: u.id?.toString() || "",
        userId: u.user_id?.toString() || "",
        name: u.name || "",
        email: u.email || "",
        phone: u.phone || "",
        firmName: u.firm_name || "",
        businessType: u.business_type || "",
        businessDetails: u.business_details || "",

        // ✅ categories (safe mapping)
        categories: Array.isArray(u.categories)
          ? u.categories
            .map((c: any) =>
              typeof c === "string" ? c : c?.name || ""
            )
            .filter(Boolean)
          : [],

        // ✅ subcategories
        sub_categories: Array.isArray(u.sub_categories)
          ? u.sub_categories
            .map((sc: any) =>
              typeof sc === "string" ? sc : sc?.name || ""
            )
            .filter(Boolean)
          : [],

        // ✅ documents
        documents: Array.isArray(u.documents)
          ? u.documents.map((d: any) => ({
            id: d.id?.toString() || "",
            name: d.name || "Untitled Document",
            type: d.type || "PDF",
            size: formatFileSize(d.size),
            year: d.year || "-",
            category: d.category || "-",
            status: d.status || "Pending",
            path: d.path || "",
          }))
          : [],

        status: u.status || "",
        createdAt: u.created_at || "",
        additionalInfo: u.additional_info || "",
        password: "", // ❗ never expose password from API
      }));

      console.log("Formatted users:", formatted);
      setUsers(formatted);
    } catch (error: any) {
      console.error("Failed to fetch users", error);
      toast.error(error.response?.data?.message || "Failed to load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);


  return (
    <HostAdminLayout>
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Dashboard</p>
          <h1 className="text-3xl font-bold">
            {user?.name || "Loading..."}
          </h1>

          <p className="text-sm text-muted-foreground mt-1">
            Host Application — ID: {user?.application_id || "Loading..."}
          </p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 border border-border px-4 py-2.5 text-sm rounded-lg hover:bg-muted transition-colors font-medium">
            <BarChart3 className="w-4 h-4" />
            Reports
          </button>
          <Link
            to="/host/users"
            className="flex items-center gap-2 bg-gradient-to-r from-accent to-accent/80 text-accent-foreground px-5 py-2.5 text-sm font-semibold rounded-lg hover:shadow-lg transition-all active:scale-[0.98]"
          >
            <UserPlus className="w-4 h-4" />
            Add User
          </Link>
        </div>
      </div>

      {/* Metrics */}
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
            <p className="metric-label mt-1">{m.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_320px] gap-6">
        {/* Users Table */}
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-display font-semibold text-sm">Recent Users</h2>
            <span className="status-badge bg-muted text-muted-foreground">
              {users?.length || 0} total
            </span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center text-xs font-bold font-display text-foreground">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-sm">User</td>
                  <td>
                    <span className={`status-badge ${user.status === 'Active' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'
                      }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="text-xs text-muted-foreground">-</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Subscription Limits */}
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-display font-semibold text-sm">Subscription Limits</h2>
          </div>
          <div className="p-5 space-y-6">
            {limits.map((l) => {
              const percent = (l.used / l.limit) * 100;
              return (
                <div key={l.label}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{l.label}</span>
                    <span className="font-display text-xs font-medium">
                      {l.unit ? `${l.used} ${l.unit}` : l.used.toLocaleString()} / {l.unit ? `${l.limit} ${l.unit}` : l.limit.toLocaleString()}
                    </span>
                  </div>
                  <div className="bar-gauge">
                    <div
                      className={`bar-gauge-fill ${percent > 80 ? 'bg-gradient-to-r from-destructive to-destructive/60' :
                        percent > 60 ? 'bg-gradient-to-r from-warning to-warning/60' :
                          'bg-gradient-to-r from-accent to-accent/60'
                        }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </HostAdminLayout>
  );
};

export default HostAdminDashboard;
