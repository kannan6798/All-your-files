import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ChevronDown, ChevronRight, Search, Layers, FolderOpen, Link2, Save } from 'lucide-react';
import HostAdminLayout from '@/components/HostAdminLayout';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import axios from 'axios';
import React from "react";
import { useNavigate } from "react-router-dom";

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

// Available categories (same source as HostCategoriesPage)
const allCategories = [
  { id: '1', name: 'GST', subCategories: ['GSTR-1', 'GSTR-2', 'GSTR-3B', 'GSTR-9'] },
  { id: '2', name: 'Income Tax', subCategories: ['ITR-1', 'ITR-2'] },
  { id: '3', name: 'TDS', subCategories: ['Form 26Q', 'Form 24Q'] },
  { id: '4', name: 'Loan Processing', subCategories: [] },
  { id: '5', name: 'Company Registration', subCategories: [] },
  { id: '6', name: 'KYC', subCategories: [] },
  { id: '7', name: 'Bank Details', subCategories: [] },
  { id: '8', name: 'ROC Documents', subCategories: [] },
  { id: '9', name: 'Income Proof', subCategories: [] },
];

const flatCategories = allCategories.flatMap(c => [c.name, ...c.subCategories]);

const initialMappings: BusinessTypeMapping[] = [
];

const HostMappingPage = () => {
  const [mappings, setMappings] = useState<BusinessTypeMapping[]>(initialMappings);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
   const navigate = useNavigate();
  
    const [user, setUser] = useState<any | null>(null);

  // Create / Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategories, setFormCategories] = useState<string[]>([]);
  const [formSubCategories, setFormSubCategories] = useState<string[]>([]);
  const [availableCategories, setAvailableCategories] = useState<Category[]>([]);
  

  // Delete confirm
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openCreate = () => {
    setEditId(null);
    setFormName('');
    setFormDesc('');
    setFormCategories([]);
    setModalOpen(true);
  };

  const openEdit = (m: BusinessTypeMapping) => {
  setEditId(m.id);
  setFormName(m.name);
  setFormDesc(m.description);

  // Convert backend objects to ID strings for toggles
  setFormCategories(
    (m.categories || []).map((cat: any) => cat.id.toString())
  );

  setFormSubCategories(
    (m.sub_categories || []).map((sub: any) => sub.id.toString())
  );

  setModalOpen(true);
};

 const toggleCategory = (id: string, isSub = false) => {
  if (isSub) {
    setFormSubCategories(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  } else {
    setFormCategories(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  }
};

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


 const handleSave = async () => {
  if (!formName.trim()) {
    toast.error("Business Type name is required");
    return;
  }

  if (formCategories.length === 0 && formSubCategories.length === 0) {
    toast.error("Map at least one category or subcategory");
    return;
  }

  const token = localStorage.getItem("token");
  if (!token) {
    toast.error("Please login again");
    return;
  }

  try {
    const payload = {
      name: formName,
      description: formDesc || "",
      categories: formCategories,        // array of category IDs
      subcategories: formSubCategories,  // array of subcategory IDs
    };

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    };

    if (editId) {
      await axios.put(`/api/business-types/${editId}`, payload, config);
      toast.success("Mapping updated");
    } else {
      await axios.post("/api/business-types", payload, config);
      toast.success("Mapping created");
    }

    setModalOpen(false);
    fetchMappings(); // refresh list
  } catch (err: any) {
    console.error("Save mapping error:", err);

    if (err.response?.status === 401) {
      toast.error("Session expired. Please login again.");
    } else {
      toast.error(err.response?.data?.message || "Failed to save mapping");
    }
  }
};

  const confirmDelete = async () => {
  if (!deleteId) return;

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

    // ✅ API call
    await axios.delete(`/api/business-types/${deleteId}`, config);

    // ✅ Update local state safely
    setMappings((prev) =>
      prev.filter((m) => m.id?.toString() !== deleteId.toString())
    );

    if (expandedId === deleteId) {
      setExpandedId(null);
    }

    toast.success("Business Type removed");
  } catch (err: any) {
    console.error("Error deleting mapping:", err);

    if (err.response?.status === 401) {
      toast.error("Session expired. Please login again.");
    } else {
      toast.error(
        err.response?.data?.message || "Failed to delete business type"
      );
    }
  } finally {
    setDeleteOpen(false);
    setDeleteId(null);
  }
};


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

  const filtered = mappings.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.categories.some(c => c.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <HostAdminLayout>
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Configuration</p>
          <h1 className="text-3xl font-bold font-display tracking-tight">Mapping</h1>
          <p className="text-sm text-muted-foreground mt-1">Create Business Types and map categories for automated user workflows</p>
        </div>
        <Button onClick={openCreate} className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground font-semibold hover:shadow-lg active:scale-[0.98] transition-all">
          <Plus className="w-4 h-4" />
          Create Business Type
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Business Types', value: mappings.length.toString(), icon: Layers },
          { label: 'Total Mappings', value: mappings.reduce((s, m) => s + m.categories.length, 0).toString(), icon: Link2 },
          { label: 'Unique Categories', value: [...new Set(mappings.flatMap(m => m.categories))].length.toString(), icon: FolderOpen },
        ].map(m => (
          <div key={m.label} className="metric-block">
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-accent">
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
            placeholder="Search business types or categories..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm"
          />
        </div>
      </div>

      {/* Mapping Index */}
      <div className="glass-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-display font-semibold text-sm">Mapping Index</h2>
          <span className="status-badge bg-muted text-muted-foreground">{filtered.length} types</span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-16 text-center text-muted-foreground animate-fade-in">
            <div className="w-14 h-14 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Layers className="w-6 h-6 opacity-40" />
            </div>
            <p className="text-sm font-medium mb-1">No business types found</p>
            <p className="text-xs text-muted-foreground">
              {search ? 'Try a different search term.' : 'Click "Create Business Type" to get started.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map(mapping => {
              const isExpanded = expandedId === mapping.id;
              return (
                <div key={mapping.id}>
                  <div
                    className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors cursor-pointer group"
                    onClick={() => setExpandedId(isExpanded ? null : mapping.id)}
                  >
                    <button className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                    <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center shrink-0">
                      <Layers className="w-4.5 h-4.5 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-semibold text-sm">{mapping.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{mapping.description}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="secondary" className="text-[10px]">
                        <Link2 className="w-2.5 h-2.5 mr-1" />
                        {(mapping.categories?.length || 0) + (mapping.sub_categories?.length || 0)} categories
                      </Badge>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={e => { e.stopPropagation(); openEdit(mapping); }}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/60 hover:text-destructive" onClick={e => { e.stopPropagation(); setDeleteId(mapping.id); setDeleteOpen(true); }}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded mapping details */}
{isExpanded && (
  <div className="bg-muted/20 border-t border-border px-5 py-4 animate-fade-in">
    <div className="grid grid-cols-2 gap-6">

      {/* Mapped Categories + Subcategories */}
      <div>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-3">
          Mapped Categories
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(mapping.categories || []).map((cat: any) => (
            <React.Fragment key={cat.id}>
              {/* Main category badge */}
              <Badge variant="secondary" className="text-xs">
                <FolderOpen className="w-3 h-3 mr-1" />
                {cat.name}
              </Badge>

              {/* Subcategory badges inline */}
              {(mapping.sub_categories || [])
                .filter((sub: any) => sub.category_id === cat.id)
                .map((sub: any) => (
                  <Badge key={sub.id} variant="secondary" className="text-xs">
                    <FolderOpen className="w-3 h-3 mr-1" />
                    {sub.name}
                  </Badge>
                ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Details section */}
      <div>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-3">
          Details
        </p>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2.5 bg-background rounded-lg border border-border">
            <span className="text-xs text-muted-foreground">Created</span>
            <span className="text-xs font-medium">{mapping.created_at.split('T')[0]}</span>
          </div>
          <div className="flex items-center justify-between p-2.5 bg-background rounded-lg border border-border">
            <span className="text-xs text-muted-foreground">Categories</span>
            <span className="text-xs font-bold font-display">
              {(mapping.categories?.length || 0) + (mapping.sub_categories?.length || 0)}
            </span>
          </div>
        </div>
      </div>

    </div>
  </div>
)}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Layers className="w-5 h-5 text-accent" />
              {editId ? 'Edit Business Type' : 'Create Business Type'}
            </DialogTitle>
            <DialogDescription>
              {editId ? 'Update the business type and its category mappings.' : 'Define a new business type and map categories to it.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <Layers className="w-3 h-3" />
                Business Type Name <span className="text-destructive">*</span>
              </label>
              <Input
                value={formName}
                onChange={e => setFormName(e.target.value)}
                placeholder="e.g. Proprietorship, Private Limited"
                className="bg-muted/40"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Description</label>
              <Input
                value={formDesc}
                onChange={e => setFormDesc(e.target.value)}
                placeholder="Brief description of this business type"
                className="bg-muted/40"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <Link2 className="w-3 h-3" />
                Map Categories <span className="text-destructive">*</span>
              </label>
            <div className="border border-border rounded-lg p-3 bg-muted/20 max-h-48 overflow-y-auto space-y-1">
 {availableCategories.map(cat => (
  <div key={cat.id}>
    {/* Parent category */}
    <div className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted/40 transition-colors">
      <Checkbox
        checked={formCategories.includes(cat.id)}
        onCheckedChange={() => toggleCategory(cat.id)}
        id={`map-${cat.id}`}
      />
      <label htmlFor={`map-${cat.id}`} className="text-sm font-medium cursor-pointer flex-1 flex items-center gap-1.5">
        <FolderOpen className="w-3.5 h-3.5 text-accent" />
        {cat.name}
      </label>
    </div>

    {/* Subcategories */}
    {cat.subCategories.length > 0 && (
      <div className="ml-6 space-y-0.5">
        {cat.subCategories.map(sub => (
          <div key={sub.id} className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-muted/40 transition-colors">
            <Checkbox
              checked={formSubCategories.includes(sub.id)}
              onCheckedChange={() => toggleCategory(sub.id, true)}
              id={`map-sub-${sub.id}`}
            />
            <label htmlFor={`map-sub-${sub.id}`} className="text-xs cursor-pointer flex-1">{sub.name}</label>
          </div>
        ))}
      </div>
    )}
  </div>
))}
</div>
           {[...formCategories, ...formSubCategories].map(id => {
  const cat =
    availableCategories.find(c => c.id === id) ||
    availableCategories.flatMap(c => c.subCategories).find(s => s.id === id);
  return (
    <Badge
      key={id}
      variant="secondary"
      className="text-[10px] cursor-pointer"
      onClick={() => toggleCategory(id, formSubCategories.includes(id))}
    >
      {cat?.name} ×
    </Badge>
  );
})}
              <p className="text-[10px] text-muted-foreground">
                {formCategories.length} categories selected — these will auto-assign when this business type is chosen during user creation
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground font-semibold">
              <Save className="w-4 h-4" />
              {editId ? 'Update Mapping' : 'Save Mapping'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">Confirm Delete</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-2">
            Are you sure you want to delete this business type mapping? This won't affect existing users.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </HostAdminLayout>
  );
};

export default HostMappingPage;
