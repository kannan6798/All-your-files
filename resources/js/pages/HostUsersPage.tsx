import { useState, useEffect } from 'react';
import { Users, Plus, Search, Eye, Download, CheckCircle2, FileText, Calendar, ChevronDown, ChevronRight, Upload, X, Shield, Building2, Phone, Mail, User, Briefcase, Info, Trash2, Edit2, FolderOpen, Tag } from 'lucide-react';
import HostAdminLayout from '@/components/HostAdminLayout';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getRequiredDocuments } from '@/components/CategoryDocumentMap';
import { toast } from 'sonner';
import axios from 'axios';
import { useNavigate } from "react-router-dom";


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

export interface BusinessTypeMapping {
  id: string;
  name: string;
  description: string;
  categories: string[];
  subcategories: string[];
  createdAt: string;
  sub_categories: string[];
  created_at: string[];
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

interface SubCategory {
  id: string;
  name: string;
  description: string;
}

interface Category {
  id: string;
  name: string;
  description: string;
  subCategories: SubCategory[];
}


const generateId = () => `USR-${Date.now().toString(36).toUpperCase()}`;
const generatePassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

// Business Type → Category mappings (mirrors HostMappingPage data)
const businessTypeMappings = [
  { id: '1', name: 'Proprietorship', categories: ['GST', 'Bank Details', 'KYC'] },
  { id: '2', name: 'Partnership', categories: ['GST', 'Income Tax', 'Bank Details', 'KYC'] },
  { id: '3', name: 'Private Limited', categories: ['ROC Documents', 'GST', 'Bank Details', 'Company Registration'] },
  { id: '4', name: 'Loan Applicant', categories: ['KYC', 'Income Proof', 'Bank Details', 'Loan Processing'] },
  { id: '5', name: 'GST Registered Business', categories: ['GST', 'GSTR-1', 'GSTR-3B', 'GSTR-9', 'Bank Details'] },
];

const mockDocuments: UserDocument[] = [
];

const initialUsers: ManagedUser[] = [
];

const getFileType = (fileName: string): string => {
  const ext = fileName.split('.').pop()?.toUpperCase() || '';
  if (ext === 'XLSX' || ext === 'XLS') return 'XLSX';
  if (ext === 'DOC' || ext === 'DOCX') return 'WORD';
  if (ext === 'PDF') return 'PDF';
  return ext;
};

const formatFileSize = (bytes: string | number | null | undefined) => {
  const size = parseFloat(bytes as string); // ✅ safer than Number()

  if (!size || isNaN(size)) return '0 KB';

  if (size < 1024) return size + ' B';
  if (size < 1024 * 1024)
    return (size / 1024).toFixed(1) + ' KB';
  return (size / (1024 * 1024)).toFixed(1) + ' MB';
};

const ACCEPTED_FILE_TYPES = '.pdf,.doc,.docx,.xls,.xlsx';

const initialMappings: BusinessTypeMapping[] = [
];

const HostUsersPage = () => {
  const [users, setUsers] = useState<ManagedUser[]>(initialUsers);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [credentialsOpen, setCredentialsOpen] = useState(false);
  const [detailUser, setDetailUser] = useState<ManagedUser | null>(null);
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [editUser, setEditUser] = useState<ManagedUser | null>(null);
  const [newCredentials, setNewCredentials] = useState({ userId: '', password: '' });
  const [uploading, setUploading] = useState(false);
  const [uploadYear, setUploadYear] = useState<number>(new Date().getFullYear());
  const [uploadCategory, setUploadCategory] = useState<string>('');
  const [selectedDocCategory, setSelectedDocCategory] = useState<string>('all');
  const [selectedRequiredCategory, setSelectedRequiredCategory] = useState<string>('all');
  const [mappings, setMappings] = useState<BusinessTypeMapping[]>(initialMappings);

    const [loading, setLoading] = useState(true);
     const navigate = useNavigate();

  const [user, setUser] = useState<any | null>(null);

    
  const [form, setForm] = useState({
    name: '', email: '', phone: '', firmName: '',
    businessType: '', businessDetails: '', additionalInfo: '',
  });
  const [formCategories, setFormCategories] = useState<string[]>([]);
  const [editCategories, setEditCategories] = useState<string[]>([]);

  const [availableCategories, setAvailableCategories] = useState<Category[]>([]);


  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', firmName: '', businessType: '', businessDetails: '', additionalInfo: '' });
    setFormCategories([]);
  };

 // ✅ Handle Business Type selection
const handleBusinessTypeChange = (businessType: string, isEdit = false) => {
  console.log('Selected Business Type ID:', businessType);

  // Find mapping by ID
  const mapping = mappings.find(m => String(m.id) === businessType);
  console.log('Mapping found:', mapping);

  // Extract categories and subcategories as names
  const cats = mapping
    ? [
        ...(mapping.categories?.map(c => (typeof c === 'string' ? c : c.name)) || []),
        ...(mapping.sub_categories?.map(c => (typeof c === 'string' ? c : c.name)) || []),
      ]
    : [];
  console.log('Categories to assign:', cats);

  if (isEdit) {
    setEditUser(prev => prev ? { ...prev, businessType: businessType } : null);
    setEditCategories(cats);
  } else {
    setForm(prev => ({ ...prev, businessType: businessType }));
    setFormCategories(cats);
  }
};


const fetchMappings = async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    toast.error("Please login again");
    return;
  }

  try {
    const res = await axios.get("/api/business-types", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    console.log("API response:", res);
    console.log("Data received:", res.data);

    // ✅ Handle Laravel format
    const mappingsArray = Array.isArray(res.data?.data)
      ? res.data.data
      : Array.isArray(res.data)
      ? res.data
      : [];

    setMappings(mappingsArray);
  } catch (err: any) {
    console.error("Error fetching mappings:", err);

    if (err.response?.status === 401) {
      toast.error("Session expired. Please login again.");
    } else {
      toast.error(err.response?.data?.message || "Failed to load mappings");
    }
  }
};


useEffect(() => {
  fetchCategories();
  fetchMappings();
}, []);

  const categoryIds = formCategories.map(name => 
  availableCategories.find(c => c.name === name)?.id
).filter(Boolean);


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


  // ✅ Corrected handleCreate
const handleCreate = async () => {
  // 1️⃣ Validation
  if (!form.name || !form.email || !form.phone || !form.firmName || !form.businessType) {
    toast.error("Please fill all required fields");
    return;
  }

  const phonePattern = /^\d{10}$/;
  if (!phonePattern.test(form.phone)) {
    toast.error("Phone number must be exactly 10 digits");
    return;
  }

  // 2️⃣ Check duplicate email locally
  const emailExists = users.some((u) => u.email === form.email);
  if (emailExists) {
    toast.error("Email already exists");
    return;
  }

  const token = localStorage.getItem("token");
  if (!token) {
    toast.error("Please login again");
    return;
  }

  try {
    // 3️⃣ API payload
    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      firm_name: form.firmName,
      business_type: Number(form.businessType),
      business_details: form.businessDetails || "",
      additional_info: form.additionalInfo || "",
    };

    // 4️⃣ API call to backend
    const response = await axios.post("/api/users", payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    const data = response.data?.data;
    if (!data) {
      throw new Error("Invalid API response");
    }

    // 5️⃣ Extract backend-generated User ID & Password
    const userIdFromBackend = data.user.user_id;
    const passwordFromBackend = data.credentials.password;

    // 6️⃣ Format user object for frontend
    const formattedUser = {
      id: data.user.id?.toString() || "",
      userId: userIdFromBackend,
      name: data.user.name || "",
      email: data.user.email || "",
      phone: data.user.phone || "",
      firmName: data.user.firm_name || "",
      businessType: data.user.business_type || "",
      businessDetails: data.user.business_details || "",
      additionalInfo: data.user.additional_info || "",
      categories: data.user.categories || [],
      sub_categories: data.user.sub_categories || [],
      documents: [],
      status: data.user.status || "",
      createdAt: data.user.created_at || "",
    };

    // 7️⃣ Update frontend state
    setUsers((prev) => [formattedUser, ...prev]);
    setNewCredentials({
      userId: userIdFromBackend,
      password: passwordFromBackend,
    });

    // 8️⃣ Open credentials dialog
    setCreateOpen(false);
    setCredentialsOpen(true);
    resetForm();

    toast.success("User created successfully");
  } catch (err: any) {
    console.error("Create User Error:", err);

    if (err.response?.status === 401) {
      toast.error("Session expired. Please login again.");
    } else {
      toast.error(err.response?.data?.message || "Failed to create user");
    }
  }
};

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


const fetchCategories = async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    toast.error("Please login again");
    return;
  }

  try {
    const res = await axios.get("/api/categories", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    console.log("API response:", res.data);

    // ✅ Correct data extraction
    const categoriesArray = Array.isArray(res.data?.data)
      ? res.data.data
      : [];

    // ✅ Correct mapping
    const formatted = categoriesArray.map((cat: any) => ({
      id: cat.id?.toString() || "",
      name: cat.name || "",
      description: cat.description || "",

      subCategories: Array.isArray(cat.subCategories)
        ? cat.subCategories.map((sub: any) => ({
            id: sub.id?.toString() || "",
            name: sub.name || "",
            description: sub.description || "",
          }))
        : [],
    }));

    setAvailableCategories(formatted);
  } catch (error: any) {
    console.error("Failed to fetch categories", error);

    if (error.response?.status === 401) {
      toast.error("Session expired. Please login again.");
    } else {
      toast.error(error.response?.data?.message || "Failed to load categories");
    }
  }
};

useEffect(() => {
  fetchCategories();
}, []);


useEffect(() => {
  if (!editUser) return;

  // Combine categories + subcategories from the user
  const combined = [
    ...(editUser.categories ?? []),
    ...(editUser.sub_categories ?? []),
  ];

  setEditCategories(combined);
}, [editUser]);

 const handleEdit = async () => {
  if (!editUser) return;

  const token = localStorage.getItem("token");
  if (!token) {
    toast.error("Please login again");
    return;
  }

  try {
    // 1️⃣ Prepare payload
    const payload = {
      name: editUser.name,
      email: editUser.email,
      phone: editUser.phone,
      firm_name: editUser.firmName,
      business_type: Number(editUser.businessType),
      business_details: editUser.businessDetails || "",
      additional_info: editUser.additionalInfo || "",
      status: editUser.status,
    };

    // 2️⃣ API call with auth
    const response = await axios.put(
      `/api/users/${editUser.id}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      }
    );

    console.log("Update response:", response.data);

    // 3️⃣ Extract user safely
    const updatedUser =
      response.data?.data || response.data?.user || response.data;

    if (!updatedUser || !updatedUser.id) {
      throw new Error("API returned unexpected structure");
    }

    // 4️⃣ Format updated user
    const formattedUser = {
      id: updatedUser.id?.toString() || "",
      userId: updatedUser.user_id || "",
      name: updatedUser.name || "",
      email: updatedUser.email || "",
      phone: updatedUser.phone || "",
      firmName: updatedUser.firm_name || "",
      businessType: updatedUser.business_type || "",
      businessDetails: updatedUser.business_details || "",
      categories: Array.isArray(updatedUser.categories)
        ? updatedUser.categories.map((c: any) => c?.name || "").filter(Boolean)
        : [],
      sub_categories: Array.isArray(updatedUser.sub_categories)
        ? updatedUser.sub_categories.map((sc: any) => sc?.name || "").filter(Boolean)
        : [],
      documents: [], // fill if needed
      status: updatedUser.status || "",
      createdAt: updatedUser.created_at || "",
      additionalInfo: updatedUser.additional_info || "",
      password: "", // never store password
    };

    // 5️⃣ Update state
    setUsers((prev) =>
      prev.map((u) => (u.id?.toString() === formattedUser.id ? formattedUser : u))
    );

    setEditUser(null);
    toast.success("User updated successfully");
  } catch (err: any) {
    console.error("Update User Error:", err);

    if (err.response?.status === 401) {
      toast.error("Session expired. Please login again.");
    } else {
      toast.error(
        err.response?.data?.message || err.message || "Failed to update user"
      );
    }
  }
};

 const handleDelete = async (id: string) => {
  const token = localStorage.getItem("token");
  if (!token) {
    toast.error("Please login again");
    return;
  }

  try {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    };

    // ✅ Call API
    await axios.delete(`/api/users/${id}`, config);

    // ✅ Remove from local state safely
    setUsers((prev) => prev.filter((u) => u.id?.toString() !== id.toString()));

    if (detailUser?.id?.toString() === id.toString()) {
      setDetailUser(null);
    }

    toast.success("User removed successfully");
  } catch (err: any) {
    console.error("Delete User Error:", err);

    if (err.response?.status === 401) {
      toast.error("Session expired. Please login again.");
    } else {
      toast.error(err.response?.data?.message || "Failed to delete user");
    }
  }
};

 const handleVerifyDoc = async (userId: string, docId: string) => {
  const token = localStorage.getItem("token");
  if (!token) {
    toast.error("Please login again");
    return;
  }

  try {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    };

    // 1️⃣ Call backend API to update document status
    const res = await axios.put(`/api/documents/${docId}/status`, { status: "Verified" }, config);

    // 2️⃣ Safely extract updated document
    const updatedDoc = res.data?.document || res.data?.data || null;

    if (!updatedDoc || !updatedDoc.id) {
      throw new Error("Invalid API response");
    }

    const updatedDocId = updatedDoc.id.toString();

    // 3️⃣ Update users array in state
    setUsers(prev =>
      prev.map(u =>
        u.id?.toString() === userId.toString()
          ? {
              ...u,
              documents: u.documents.map(d =>
                d.id?.toString() === updatedDocId
                  ? { ...d, status: updatedDoc.status }
                  : d
              ),
            }
          : u
      )
    );

    // 4️⃣ Update detailUser if it matches
    if (detailUser?.id?.toString() === userId.toString()) {
      setDetailUser(prev =>
        prev
          ? {
              ...prev,
              documents: prev.documents.map(d =>
                d.id?.toString() === updatedDocId
                  ? { ...d, status: updatedDoc.status }
                  : d
              ),
            }
          : null
      );
    }

    toast.success(res.data?.message || "Document verified");
  } catch (err: any) {
    console.error("Verify Document Error:", err);

    if (err.response?.status === 401) {
      toast.error("Session expired. Please login again.");
    } else {
      toast.error(err.response?.data?.message || err.message || "Failed to verify document");
    }
  }
};


  const handleUploadDocuments = async (files: FileList | null) => {
  if (!files || !detailUser) return;
  setUploading(true);

  const allowedExtensions = ['pdf', 'doc', 'docx', 'xls', 'xlsx'];
  const maxSize = 20 * 1024 * 1024; // 20MB

  const formData = new FormData();

  Array.from(files).forEach(file => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!allowedExtensions.includes(ext)) {
      toast.error(`"${file.name}" is not a supported format.`);
      return;
    }
    if (file.size > maxSize) {
      toast.error(`"${file.name}" exceeds 20MB limit.`);
      return;
    }
    formData.append('files[]', file);
  });

  // Include user_id and additional info
  formData.append('user_id', detailUser.id.toString());
  formData.append('year', uploadYear.toString());
  if (uploadCategory) formData.append('category', uploadCategory);

  const token = localStorage.getItem('token');
  if (!token) {
    toast.error('Please login again');
    setUploading(false);
    return;
  }

  try {
    const res = await axios.post('/api/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    // Safely get documents array
    const docsArray = res.data?.documents || res.data?.data || [];
    const formattedDocuments = docsArray.map((d: any) => ({
      ...d,
      size: formatFileSize(d.size),
    }));

    toast.success(res.data?.message || 'Documents uploaded successfully');

    // Update local state
    const updatedUser = {
      ...detailUser,
      documents: [...formattedDocuments, ...detailUser.documents],
    };

    setUsers(prev =>
      prev.map(u => u.id?.toString() === detailUser.id.toString() ? updatedUser : u)
    );
    setDetailUser(updatedUser);
  } catch (err: any) {
    console.error('Upload Error:', err);
    if (err.response?.status === 401) {
      toast.error('Session expired. Please login again.');
    } else {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  } finally {
    setUploading(false);
  }
};

const downloadFile = async (doc: UserDocument) => {
  const token = localStorage.getItem('token');
  if (!token) {
    toast.error('Please login again');
    return;
  }

  try {
    const res = await axios.get(`/api/documents/download/${doc.id}`, {
      responseType: 'blob', // important for binary files
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/octet-stream',
      },
    });

    // Create blob URL and trigger download
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;

    // Safe filename fallback
    const safeName = doc.name ? doc.name.replace(/[^\w\d_-]/g, '_') : 'document';
    const extension = doc.type || 'pdf';
    link.setAttribute('download', `${safeName}.${extension}`);

    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    toast.success('File download started');
  } catch (err: any) {
    console.error('Download File Error:', err);
    if (err.response?.status === 401) {
      toast.error('Session expired. Please login again.');
    } else {
      toast.error(err.response?.data?.message || 'Failed to download file');
    }
  }
};


 const handleDeleteDoc = async (docId: string) => {
  if (!detailUser) return;

  const token = localStorage.getItem('token');
  if (!token) {
    toast.error('Please login again');
    return;
  }

  try {
    // ✅ Call backend API to delete document
    await axios.delete(`/api/documents/${docId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    // ✅ Update local state
    const updatedUser = {
      ...detailUser,
      documents: detailUser.documents.filter(d => d.id?.toString() !== docId.toString()),
    };

    setUsers(prev =>
      prev.map(u => u.id?.toString() === detailUser.id.toString() ? updatedUser : u)
    );

    setDetailUser(updatedUser);

    toast.success('Document removed successfully');
  } catch (err: any) {
    console.error('Delete Document Error:', err);

    if (err.response?.status === 401) {
      toast.error('Session expired. Please login again.');
    } else {
      toast.error(err.response?.data?.message || 'Failed to delete document');
    }
  }
};

const filteredUsers = users?.filter(u =>
  (u?.name?.toLowerCase() ?? '').includes(search.toLowerCase()) ||
  (u?.firmName?.toLowerCase() ?? '').includes(search.toLowerCase()) ||
  (u?.userId?.toLowerCase() ?? '').includes(search.toLowerCase())
) || [];

  const availableYears = detailUser
    ? [...new Set(detailUser.documents.map(d => d.year))].sort((a, b) => b - a)
    : [];

  const filteredDocs = detailUser
    ? detailUser.documents.filter(d =>
        (selectedYear === 'all' || d.year === selectedYear) &&
        (selectedDocCategory === 'all' || d.category === selectedDocCategory)
      )
    : [];

  const activeCount = users?.filter(u => u?.status === 'Active').length || 0;
const totalDocs = users?.reduce((sum, u) => sum + (u?.documents?.length ?? 0), 0) ?? 0;

  
const requiredDocs = detailUser
  ? (
      selectedRequiredCategory === 'all'
        ? [...(detailUser.categories ?? []), ...(detailUser.sub_categories ?? [])]
        : [selectedRequiredCategory]
    )
  : [];

    const getCategoryDisplayName = (item: any): string => {
  if (typeof item === 'string') return item;
  if (item && typeof item === 'object' && typeof item.name === 'string') {
    return item.name;
  }
  return '—'; // or String(item) if you prefer
};

  return (
    <HostAdminLayout>
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Management</p>
          <h1 className="text-3xl font-bold font-display tracking-tight">User Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Create and manage your client users</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground font-semibold hover:shadow-lg active:scale-[0.98] transition-all">
          <Plus className="w-4 h-4" />
          Create User
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Users', value: users.length.toString(), icon: Users, color: 'text-primary' },
          { label: 'Active Users', value: activeCount.toString(), icon: Shield, color: 'text-success' },
          { label: 'Inactive', value: (users.length - activeCount).toString(), icon: User, color: 'text-warning' },
          { label: 'Documents', value: totalDocs.toString(), icon: FileText, color: 'text-accent' },
        ].map(m => (
          <div key={m.label} className="metric-block">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${m.color}`}>
                <m.icon className="w-5 h-5" />
              </div>
            </div>
            <p className="metric-value mb-1">{m.value}</p>
            <p className="metric-label mt-1">{m.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="glass-card mb-6">
        <div className="flex items-center gap-3 px-5 py-3">
          <Search className="w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, firm, or user ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm"
          />
        </div>
      </div>

      {/* Users List */}
      <div className="space-y-3">
        {filteredUsers.map(user => (
          <div key={user?.id} className="glass-card overflow-hidden transition-all duration-300">
            <div
              className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => setExpandedUser(expandedUser === user?.id ? null : user?.id)}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center text-xs font-bold font-display text-foreground shrink-0">
                {user?.name
  ? user.name.split(' ').map(n => n[0]).join('')
  : ''}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm">{user?.name || ''}</p>
                  <span className="text-[10px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">{user?.userId || ''}</span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-xs text-muted-foreground truncate">{user?.firmName || ''}</p>
                  <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 border-accent/30 text-accent">
                    <Briefcase className="w-2 h-2 mr-0.5" />
  {user?.businessType 
    ? mappings.find(m => String(m.id) === String(user.businessType))?.name || ''
    : ''}
</Badge>
                  {user?.categories?.length > 0 && (
  <div className="flex items-center gap-1">
    {user?.categories?.slice(0, 2).map((cat, idx) => {
  const display = getCategoryDisplayName(cat);
  return (
    <Badge key={`${display}-${idx}`} variant="secondary" className="text-[9px] px-1.5 py-0 h-4">
      {display}
    </Badge>
  );
})}
    {user?.categories.length > 2 && (
      <span className="text-[10px] text-muted-foreground">+{user?.categories.length - 2}</span>
    )}
  </div>
)}
                  
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
               <span
  className={`status-badge ${
    user?.status === 'Active' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'
  }`}
>
  {user?.status || 'Unknown'}
</span>
                <span className="text-xs text-muted-foreground">{user?.documents?.length ?? 0} docs</span>
                <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={e => { e.stopPropagation(); setDetailUser(user); setSelectedYear('all'); setSelectedDocCategory('all'); setSelectedRequiredCategory('all'); }}>
                      <Eye className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={e => { e.stopPropagation(); setEditUser({ ...user }); setEditCategories([...user?.categories]); }}>
                    <Edit2 className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/60 hover:text-destructive" onClick={e => { e.stopPropagation(); handleDelete(user?.id); }}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
                {expandedUser === user?.id ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
              </div>
            </div>

            {/* Expanded Detail */}
            {expandedUser === user?.id && (
              <div className="border-t border-border animate-fade-in">
                <div className="grid grid-cols-3 gap-6 p-6">
                  {/* Contact Info */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5" /> Contact Details
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 mb-0.5">Email</p>
                        <p className="text-sm font-medium">{user?.email}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 mb-0.5">Phone</p>
                        <p className="text-sm font-medium">{user?.phone}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 mb-0.5">Created</p>
                        <p className="text-sm font-medium">{user?.createdAt ? new Date(user.createdAt).toISOString().split('T')[0] : ''}</p>
                      </div>
                    </div>
                  </div>

                  {/* Business Info */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5" /> Business Info
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 mb-0.5">Firm Name</p>
                        <p className="text-sm font-medium">{user?.firmName}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 mb-0.5">Business Type</p>
                         <Badge variant="outline" className="text-xs border-accent/30 text-accent">
                          <Briefcase className="w-3 h-3 mr-1" />
                           {user?.businessType 
  ? mappings.find(m => String(m.id) === String(user.businessType))?.name || ''
  : ''}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 mb-0.5">Details</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">{user?.businessDetails}</p>
                      </div>
                    </div>
                  </div>

                  {/* Categories & Stats */}
                 {/* Auto-Assigned Categories */}
<div className="space-y-4">
  <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
    <Tag className="w-3.5 h-3.5" /> Auto-Assigned Categories
  </h3>

  <div className="flex flex-wrap gap-1.5 mb-3">
    {(() => {
      // Helper to safely get name from string or object
      const getName = (item: any): string => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object' && 'name' in item) return item.name || '—';
        return String(item || '—');
      };

      const allCats = [
        ...(user?.categories ?? []).map(getName),
        ...(user?.sub_categories ?? []).map(getName),
      ].filter(name => name !== '—' && name.trim() !== '');

      if (allCats.length === 0) {
        return <p className="text-xs text-muted-foreground">No categories assigned</p>;
      }

      return allCats.map((name, index) => (
        <Badge key={`${name}-${index}`} variant="secondary" className="text-[10px]">
          <FolderOpen className="w-2.5 h-2.5 mr-1" />
          {name}
        </Badge>
      ));
    })()}
  </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                        <span className="text-xs text-muted-foreground">Documents</span>
                        <span className="text-sm font-bold font-display">{user?.documents?.length ?? 0}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                        <span className="text-xs text-muted-foreground">Verified</span>
                        <span className="text-sm font-bold font-display text-success">{user?.documents.filter(d => d.status === 'Verified').length}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                        <span className="text-xs text-muted-foreground">Required Docs</span>
                        <span className="text-sm font-bold font-display text-accent">{(user?.categories?.length ?? 0) + (user?.sub_categories?.length ?? 0)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {filteredUsers.length === 0 && (
          <div className="glass-card p-12 text-center">
            <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No users found</p>
          </div>
        )}
      </div>

      {/* Create User Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">Create New User</DialogTitle>
           <DialogDescription>Fill in the details below. Select a Business Type to auto-assign categories.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
            {[
              { key: 'name', label: 'Full Name', icon: User, required: true },
              { key: 'email', label: 'Email Address', icon: Mail, required: true },
              { key: 'phone', label: 'Phone Number', icon: Phone, required: true },
              { key: 'firmName', label: 'Firm Name', icon: Building2, required: true },
             
            ].map(field => (
              <div key={field.key} className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <field.icon className="w-3 h-3" />
                  {field.label} {field.required && <span className="text-destructive">*</span>}
                </label>
                <Input
                  value={form[field.key as keyof typeof form]}
                  onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  className="bg-muted/40"
                />
              </div>
            ))}

             {/* Business Type Selection */}
            <div className="space-y-1.5">
  <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
     <Briefcase className="w-3 h-3" />
    Business Type <span className="text-destructive">*</span>
  </label>
  <select
    value={form.businessType || ''}
    onChange={e => handleBusinessTypeChange(e.target.value)}
    className="flex h-10 w-full rounded-md border border-input bg-muted/40 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
  >
    <option value="">Select Business Type</option>
    {mappings.map(bt => (
      <option key={bt.id} value={String(bt.id)}>
        {bt.name}
      </option>
    ))}
  </select>
</div>

            {/* Auto-Assigned Categories Preview */}
            {formCategories.length > 0 && (
  <div className="space-y-2 p-3 bg-accent/5 border border-accent/20 rounded-xl">
    <p className="text-[10px] uppercase tracking-widest text-accent font-semibold flex items-center gap-1.5">
      <Tag className="w-3 h-3" />
      Auto-Assigned Categories ({formCategories.length})
    </p>
    <div className="flex flex-wrap gap-1.5">
      {formCategories.map(cat => (
        <Badge key={cat} variant="secondary" className="text-[10px]">
          <FolderOpen className="w-2.5 h-2.5 mr-1" />
          {cat}
        </Badge>
      ))}
    </div>
                <p className="text-[10px] text-muted-foreground">
                   {formCategories.length} documents will be required based on mapped categories
                </p>
               </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Business Details</label>
              <textarea
                value={form.businessDetails}
                onChange={e => setForm(prev => ({ ...prev, businessDetails: e.target.value }))}
                placeholder="Describe the business..."
                rows={3}
                className="flex w-full rounded-md border border-input bg-muted/40 px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Additional Information</label>
              <Input
                value={form.additionalInfo}
                onChange={e => setForm(prev => ({ ...prev, additionalInfo: e.target.value }))}
                placeholder="Any extra details..."
                className="bg-muted/40"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setCreateOpen(false); resetForm(); }}>Cancel</Button>
            <Button onClick={handleCreate} className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground font-semibold">
              Create User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Credentials Dialog */}
      <Dialog open={credentialsOpen} onOpenChange={setCredentialsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Shield className="w-5 h-5 text-accent" /> User Credentials Generated
            </DialogTitle>
            <DialogDescription>Share these credentials securely with the user. The password cannot be retrieved later.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="p-4 bg-muted/50 rounded-xl border border-border space-y-3">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1 font-semibold">User ID</p>
                <p className="font-mono text-sm font-bold text-foreground bg-background px-3 py-2 rounded-lg border border-border">{newCredentials?.userId}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1 font-semibold">Password</p>
                <p className="font-mono text-sm font-bold text-foreground bg-background px-3 py-2 rounded-lg border border-border">{newCredentials?.password}</p>
              </div>
            </div>
            <div className="p-3 bg-warning/5 border border-warning/20 rounded-lg">
              <p className="text-xs text-warning font-medium">⚠️ Save these credentials now. The password will not be shown again.</p>
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => {
                navigator.clipboard.writeText(`User ID: ${newCredentials?.userId}\nPassword: ${newCredentials?.password}`);
                toast.success('Credentials copied to clipboard');
              }}
              variant="outline"
            >
              Copy to Clipboard
            </Button>
            <Button onClick={() => setCredentialsOpen(false)} className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground font-semibold">
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">Edit User</DialogTitle>
            <DialogDescription>Update user information. Changing Business Type will re-assign categories.</DialogDescription>
          </DialogHeader>
          {editUser && (
            <div className="grid gap-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
              {[
                { key: 'name', label: 'Full Name' },
                { key: 'email', label: 'Email' },
                { key: 'phone', label: 'Phone' },
                { key: 'firmName', label: 'Firm Name' },
                
              ].map(field => (
                <div key={field.key} className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">{field.label}</label>
                  <Input
                    value={editUser[field.key as keyof ManagedUser] as string}
                    onChange={e => setEditUser(prev => prev ? { ...prev, [field.key]: e.target.value } : null)}
                    className="bg-muted/40"
                  />
                </div>
              ))}

                {/* Business Type in Edit */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                   <Briefcase className="w-3 h-3" />
                  Business Type
                </label>
                 <select
                  value={editUser.businessType}
                  onChange={e => handleBusinessTypeChange(e.target.value, true)}
                  className="flex h-10 w-full rounded-md border border-input bg-muted/40 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="">Select Business Type</option>
                  {mappings.map(bt => (
  <option key={bt.id} value={bt.id}>
    {bt.name}
  </option>
))}
                </select>
              </div>

             {/* Auto-Assigned Categories Preview in Edit */}
             {editCategories.length > 0 && (
                <div className="space-y-2 p-3 bg-accent/5 border border-accent/20 rounded-xl">
                  <p className="text-[10px] uppercase tracking-widest text-accent font-semibold flex items-center gap-1.5">
                    <Tag className="w-3 h-3" />
                    Mapped Categories ({editCategories.length})
                  </p>
                <div className="flex flex-wrap gap-1.5">
                    {editCategories.map((cat, idx) => {
  const display = getCategoryDisplayName(cat);
  return (
    <Badge key={`${display}-${idx}`} variant="secondary" className="text-[10px]">
      <FolderOpen className="w-2.5 h-2.5 mr-1" />
      {display}
    </Badge>
  );
})}
                  </div>
                </div>
              )}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Status</label>
                <div className="flex gap-2">
                  {(['Active', 'Inactive'] as const).map(s => (
                    <Button
                      key={s}
                      variant={editUser.status === s ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setEditUser(prev => prev ? { ...prev, status: s } : null)}
                      className={editUser.status === s ? 'bg-gradient-to-r from-accent to-accent/80 text-accent-foreground' : ''}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
            <Button onClick={handleEdit} className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground font-semibold">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Document Viewer Dialog */}
      <Dialog open={!!detailUser} onOpenChange={() => setDetailUser(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
          <DialogHeader className="shrink-0">
            <DialogTitle className="font-display flex items-center gap-2 text-base sm:text-lg">
              <FileText className="w-5 h-5 text-accent shrink-0" />
              <span className="truncate">Documents — {detailUser?.name}</span>
            </DialogTitle>
             <div className="flex flex-wrap items-center gap-1.5 pt-1 text-sm text-muted-foreground">
              <span className="truncate max-w-[180px] sm:max-w-none">{detailUser?.firmName}</span>
              <span>•</span>
              <span className="font-mono text-xs">{detailUser?.userId}</span>
              <span>•</span>
              <Badge variant="outline" className="text-[9px] border-accent/30 text-accent shrink-0">
                <Briefcase className="w-2 h-2 mr-0.5" />
                {detailUser?.businessType
    ? mappings.find(m => String(m.id) === String(detailUser.businessType))?.name || '—'
    : '—'}
              </Badge>
            {detailUser && ((detailUser.categories?.length ?? 0) > 0 || (detailUser.sub_categories?.length ?? 0) > 0) && (
  <div className="flex flex-wrap gap-1">
    {[...(detailUser.categories ?? []), ...(detailUser.sub_categories ?? [])].map((c, idx) => {
      const display = getCategoryDisplayName(c);
      return (
        <Badge key={`${display}-${idx}`} variant="secondary" className="text-[9px]">
          {display}
        </Badge>
      );
    })}
  </div>
)}
            
            </div>
           </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0">
            {/* Required Documents by Category */}
            {detailUser && detailUser.categories.length > 0 && (
              <div className="border border-border rounded-xl overflow-hidden">
                <div className="px-3 sm:px-4 py-2.5 bg-muted/30 border-b border-border flex items-center justify-between gap-2">
                  <h4 className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5 shrink-0">
                    <Tag className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Required Documents</span>
                    <span className="sm:hidden">Required</span>
                    <span>({requiredDocs.length})</span>
                  </h4>
                  <select
                   value={selectedRequiredCategory}
                    onChange={e => setSelectedRequiredCategory(e.target.value)}
                    className="text-xs h-7 rounded-md border border-input bg-background px-2 py-1 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-w-[120px]"
                  >
                      <option value="all">All Categories</option>
                    {detailUser && (
  [...(detailUser.categories ?? []), ...(detailUser.sub_categories ?? [])].map(cat => (
    <option key={cat} value={cat}>
      {cat}
    </option>
  ))
)}
                  </select>
                </div>
               <div className="divide-y divide-border/50 max-h-40 overflow-y-auto">
  {requiredDocs.length > 0 ? (
    requiredDocs.map((cat, i) => {
      // Find a document for this category to get its type, default to PDF
      const doc = detailUser?.documents.find(d => d.category === cat);
      const uploaded = !!doc;

      return (
        <div key={i} className="flex items-center justify-between px-3 sm:px-4 py-2 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span className="text-sm truncate">{cat}</span>
            {/* Always show type label, default to PDF if not uploaded */}
            <span className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground shrink-0">
              {doc?.type || 'PDF'}
            </span>
          </div>
          <Badge
            variant={uploaded ? 'default' : 'outline'}
            className={`text-[10px] shrink-0 ${
              uploaded
                ? 'bg-success/10 text-success border-success/20'
                : 'text-warning border-warning/30'
            }`}
          >
            {uploaded ? '✓ Uploaded' : 'Pending Upload'}
          </Badge>
        </div>
      );
    })
  ) : (
    <div className="px-4 py-3 text-center text-xs text-muted-foreground">
      No documents mapped for this category
    </div>
  )}
</div>
              </div>
             )}

           {/* Upload Section */}
            <div className="border border-dashed border-accent/30 bg-accent/5 rounded-xl p-3 sm:p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-accent" />
                  <span className="text-sm font-semibold">Upload Documents</span>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Category:</span>
                    <select
                      value={uploadCategory}
                      onChange={e => setUploadCategory(e.target.value)}
                      className="text-xs bg-background border border-border rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      <option value="">General</option>
                     {detailUser && (
  [...(detailUser.categories ?? []), ...(detailUser.sub_categories ?? [])].map(cat => (
    <option key={cat} value={cat}>
      {cat}
    </option>
  ))
)}
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Year:</span>
                    <select
                      value={uploadYear}
                      onChange={e => setUploadYear(Number(e.target.value))}
                      className="text-xs bg-background border border-border rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      {[2026, 2025, 2024, 2023, 2022].map(y => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <label className="flex flex-col items-center justify-center gap-2 py-4 cursor-pointer rounded-lg border border-dashed border-border hover:border-accent/50 hover:bg-accent/5 transition-colors">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <Upload className="w-5 h-5 text-accent" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium">Click to upload or drag files here</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">PDF, DOC, DOCX, XLS, XLSX — Max 20MB each</p>
                </div>
                <input
                  type="file"
                  multiple
                  accept={ACCEPTED_FILE_TYPES}
                  className="hidden"
                  onChange={e => handleUploadDocuments(e.target.files)}
                  disabled={uploading}
                />
              </label>
            </div>
            {/* Filters: Year + Category */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 shrink-0">
                  <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Year:</span>
                </div>
                <div className="flex gap-1 flex-wrap">
                  <Button
                      variant={selectedYear === 'all' ? 'default' : 'outline'}
                    size="sm"
                     className={`h-6 text-[11px] px-2 ${selectedYear === 'all' ? 'bg-gradient-to-r from-accent to-accent/80 text-accent-foreground' : ''}`}
                    onClick={() => setSelectedYear('all')}
                  >
                    All
                  </Button>
                   {availableYears.map(y => (
                    <Button
                     key={y}
                      variant={selectedYear === y ? 'default' : 'outline'}
                      size="sm"
                       className={`h-6 text-[11px] px-2 ${selectedYear === y ? 'bg-gradient-to-r from-accent to-accent/80 text-accent-foreground' : ''}`}
                      onClick={() => setSelectedYear(y)}
                    >
                       {y}
                    </Button>
                  ))}
                </div>
              </div>
            {detailUser && detailUser.categories.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Tag className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Category:</span>
                  </div>
                  <div className="flex gap-1 flex-wrap">
                    <Button
                      variant={selectedDocCategory === 'all' ? 'default' : 'outline'}
                      size="sm"
                      className={`h-6 text-[11px] px-2 ${selectedDocCategory === 'all' ? 'bg-gradient-to-r from-accent to-accent/80 text-accent-foreground' : ''}`}
                      onClick={() => setSelectedDocCategory('all')}
                    >
                      All
                    </Button>
                    {detailUser && (
  [...(detailUser.categories ?? []), ...(detailUser.sub_categories ?? [])].map(cat => (
    <Button
      key={cat}
      variant={selectedDocCategory === cat ? 'default' : 'outline'}
      size="sm"
      className={`h-6 text-[11px] px-2 ${selectedDocCategory === cat ? 'bg-gradient-to-r from-accent to-accent/80 text-accent-foreground' : ''}`}
      onClick={() => setSelectedDocCategory(cat)}
    >
      {cat}
    </Button>
  ))
)}
                  </div>
                </div>
              )}
            </div>

          {/* Documents Table */}
            <div className="rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="data-table w-full">
                  <thead>
                    <tr>
                      <th className="min-w-[160px]">Document</th>
                      <th className="min-w-[80px]">Category</th>
                      <th className="min-w-[50px]">Type</th>
                      <th className="min-w-[60px] hidden sm:table-cell">Size</th>
                      <th className="min-w-[50px]">Year</th>
                      <th className="min-w-[70px]">Status</th>
                      <th className="text-right min-w-[90px]">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDocs.map(doc => (
                      <tr key={doc.id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-accent/60 shrink-0" />
                            <span className="text-sm font-medium truncate max-w-[200px]">{doc.name || 'Untitled Document'}</span>
                          </div>
                        </td>
                        <td>
                          {doc.category ? (
                            <Badge variant="secondary" className="text-[10px]">{doc.category}</Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                        <td><span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">{doc.type}</span></td>
                        <td className="text-xs text-muted-foreground hidden sm:table-cell">{(doc.size)}</td>
                        <td className="text-xs font-medium">{doc.year}</td>
                        <td>
                          <span className={`status-badge text-[10px] ${
                            doc.status === 'Verified' ? 'bg-success/10 text-success' :
                            doc.status === 'Rejected' ? 'bg-destructive/10 text-destructive' :
                            'bg-warning/10 text-warning'
                          }`}>{doc.status}</span>
                        </td>
                        <td>
                          <div className="flex items-center gap-0.5 justify-end">
                            {doc.status === 'Pending' && detailUser && (
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-success hover:text-success" onClick={() => handleVerifyDoc(detailUser.id, doc.id)}>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() =>  downloadFile(doc)}>
                              <Download className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive/60 hover:text-destructive" onClick={() => handleDeleteDoc(doc.id)}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredDocs.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-8">
                          <p className="text-sm text-muted-foreground">No documents for this period</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </HostAdminLayout>
  );
};

export default HostUsersPage;
