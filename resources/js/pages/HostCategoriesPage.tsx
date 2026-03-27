import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ChevronDown, ChevronRight, FolderOpen, FileText, Search } from 'lucide-react';
import HostAdminLayout from '@/components/HostAdminLayout';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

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

const initialCategories: Category[] = [
  {
    id: '1',
    name: 'GST',
    description: 'Goods and Services Tax',
    subCategories: [
      { id: '1-1', name: 'GSTR-1', description: 'Outward supplies return' },
      { id: '1-2', name: 'GSTR-2', description: 'Inward supplies return' },
      { id: '1-3', name: 'GSTR-3B', description: 'Summary return' },
      { id: '1-4', name: 'GSTR-9', description: 'Annual return' },
    ],
  },
  {
    id: '2',
    name: 'Income Tax',
    description: 'Income Tax Filing',
    subCategories: [
      { id: '2-1', name: 'ITR-1', description: 'Sahaj - Individual income' },
      { id: '2-2', name: 'ITR-2', description: 'Individual / HUF without business income' },
    ],
  },
  {
    id: '3',
    name: 'TDS',
    description: 'Tax Deducted at Source',
    subCategories: [
      { id: '3-1', name: 'Form 26Q', description: 'TDS on payments other than salary' },
      { id: '3-2', name: 'Form 24Q', description: 'TDS on salary' },
    ],
  },
];


const HostCategoriesPage = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['1']));
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add-category' | 'edit-category' | 'add-sub' | 'edit-sub'>('add-category');
  const [editTarget, setEditTarget] = useState<{ catId?: string; subId?: string }>({});
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ catId: string; subId?: string } | null>(null);

   const [user, setUser] = useState(null);
   const navigate = useNavigate();

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const openModal = (mode: typeof modalMode, catId?: string, subId?: string) => {
    setModalMode(mode);
    setEditTarget({ catId, subId });

    if (mode === 'edit-category' && catId) {
      const cat = categories.find((c) => c.id === catId);
      setFormName(cat?.name || '');
      setFormDesc(cat?.description || '');
    } else if (mode === 'edit-sub' && catId && subId) {
      const sub = categories.find((c) => c.id === catId)?.subCategories.find((s) => s.id === subId);
      setFormName(sub?.name || '');
      setFormDesc(sub?.description || '');
    } else {
      setFormName('');
      setFormDesc('');
    }
    setModalOpen(true);
  };

  useEffect(() => {
  loadCategories();
}, []);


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

    

const loadCategories = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('No auth token found. Please log in.');

    const res = await axios.get('/api/categories', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    // Laravel API returns { success: true, data: [...] }
    const categoriesData = Array.isArray(res.data.data) ? res.data.data : [];

    const formatted = categoriesData.map((cat: any) => ({
      id: cat.id.toString(),
      name: cat.name,
      description: cat.description,
      subCategories: cat.subCategories || [], // matches Laravel 'with' relationship
    }));

    setCategories(formatted);
  } catch (error: any) {
    console.error('Failed to load categories:', error.response?.data || error.message);
    toast.error('Failed to load categories: ' + (error.message || 'Unknown error'));
  }
};


const handleSave = async () => {
  if (!formName.trim()) {
    toast.error("Name is required");
    return;
  }

  const token = localStorage.getItem("token");
  if (!token) {
    toast.error("No auth token found. Please log in.");
    return;
  }

  try {
    let response;

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    };

    if (modalMode === "add-category") {
      response = await axios.post(
        "/api/categories",
        { name: formName, description: formDesc },
        config
      );
      toast.success("Category created");
    } else if (modalMode === "edit-category" && editTarget.catId) {
      response = await axios.put(
        `/api/categories/${editTarget.catId}`,
        { name: formName, description: formDesc },
        config
      );
      toast.success("Category updated");
    } else if (modalMode === "add-sub" && editTarget.catId) {
      response = await axios.post(
        "/api/subcategories",
        { category_id: Number(editTarget.catId), name: formName, description: formDesc },
        config
      );
      toast.success("Subcategory added");
    } else if (modalMode === "edit-sub" && editTarget.subId) {
      response = await axios.put(
        `/api/subcategories/${editTarget.subId}`,
        { name: formName, description: formDesc },
        config
      );
      toast.success("Subcategory updated");
    }

    // reset form and close modal
    setModalOpen(false);
    setFormName("");
    setFormDesc("");
    setEditTarget({});

    loadCategories(); // refresh categories

  } catch (err) {
    const error = err as AxiosError;
    console.error("API ERROR:", error);

    if (error.response) {
      console.log("Server response:", error.response.data);
      toast.error(error.response.data?.message || "Operation failed");
    } else {
      toast.error("Server not reachable");
    }
  }
};

 const confirmDelete = async () => {
  if (!deleteTarget) return;

  const token = localStorage.getItem("token");
  if (!token) {
    toast.error("No auth token found. Please log in.");
    return;
  }

  try {
    const config = {
      headers: { Authorization: `Bearer ${token}` },
    };

    if (deleteTarget.subId) {
      await axios.delete(`/api/subcategories/${deleteTarget.subId}`, config);
      toast.success("Subcategory deleted");
    } else if (deleteTarget.catId) {
      await axios.delete(`/api/categories/${deleteTarget.catId}`, config);
      toast.success("Category deleted");
    } else {
      toast.error("Invalid delete target");
      return;
    }

    // Reload categories to update UI
    loadCategories();
  } catch (err: any) {
    console.error("Delete error:", err);
    toast.error(err.response?.data?.message || "Delete failed");
  } finally {
    setDeleteOpen(false);
    setDeleteTarget(null);
  }
};

  const modalTitle = {
    'add-category': 'Add Category',
    'edit-category': 'Edit Category',
    'add-sub': 'Add Subcategory',
    'edit-sub': 'Edit Subcategory',
  }[modalMode];

  const filteredCategories = searchQuery
    ? categories.filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.subCategories.some((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : categories;

  return (
    <HostAdminLayout>
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Management</p>
          <h1 className="text-3xl font-bold font-display tracking-tight">Categories</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage categories and subcategories for your application</p>
        </div>
        <button
          onClick={() => openModal('add-category')}
          className="flex items-center gap-2 bg-gradient-to-r from-accent to-accent/80 text-accent-foreground px-5 py-2.5 text-sm font-semibold rounded-lg hover:shadow-lg transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="metric-block">
          <p className="metric-label mb-3">Total Categories</p>
          <p className="metric-value">{categories.length}</p>
        </div>
        <div className="metric-block">
          <p className="metric-label mb-3">Total Subcategories</p>
          <p className="metric-value">{categories.reduce((sum, c) => sum + c.subCategories.length, 0)}</p>
        </div>
        <div className="metric-block">
          <p className="metric-label mb-3">Active Items</p>
          <p className="metric-value">{categories.length + categories.reduce((sum, c) => sum + c.subCategories.length, 0)}</p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories..."
            className="pl-9 pr-4 py-2.5 text-sm bg-card border border-border rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/50 transition-all"
          />
        </div>
      </div>

      {/* Categories list */}
      <div className="glass-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-display font-semibold text-sm">All Categories</h2>
          <span className="status-badge bg-muted text-muted-foreground">{filteredCategories.length} categories</span>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="p-16 text-center text-muted-foreground animate-fade-in">
            <div className="w-14 h-14 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-6 h-6 opacity-40" />
            </div>
            <p className="text-sm font-medium mb-1">No categories found</p>
            <p className="text-xs text-muted-foreground">
              {searchQuery ? 'Try a different search term.' : 'Click "Add Category" to get started.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredCategories.map((cat) => {
              const isExpanded = expandedIds.has(cat.id);
              return (
                <div key={cat.id}>
                  <div className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors group">
                    <button onClick={() => toggleExpand(cat.id)} className="text-muted-foreground hover:text-foreground transition-colors">
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                    <div className="w-8 h-8 bg-accent/10 rounded-lg flex items-center justify-center">
                      <FolderOpen className="w-4 h-4 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-semibold text-sm">{cat.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{cat.description}</p>
                    </div>
                    <span className="status-badge bg-muted text-muted-foreground">
                      {cat.subCategories.length} sub
                    </span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button
                        onClick={() => openModal('add-sub', cat.id)}
                        className="p-2 rounded-lg hover:bg-accent/10 text-accent transition-colors"
                        title="Add subcategory"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openModal('edit-category', cat.id)}
                        className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="Edit category"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => { setDeleteTarget({ catId: cat.id }); setDeleteOpen(true); }}
                        className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                        title="Delete category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && cat.subCategories.length > 0 && (
                    <div className="bg-muted/20">
                      {cat.subCategories.map((sub) => (
                        <div
                          key={sub.id}
                          className="flex items-center gap-3 pl-14 pr-5 py-3 hover:bg-muted/40 transition-colors group/sub border-t border-border/40"
                        >
                          <div className="w-7 h-7 bg-card border border-border rounded-md flex items-center justify-center">
                            <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{sub.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{sub.description}</p>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover/sub:opacity-100 transition-all">
                            <button
                              onClick={() => openModal('edit-sub', cat.id, sub.id)}
                              className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => { setDeleteTarget({ catId: cat.id, subId: sub.id }); setDeleteOpen(true); }}
                              className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {isExpanded && cat.subCategories.length === 0 && (
                    <div className="pl-14 pr-5 py-5 bg-muted/20 text-xs text-muted-foreground border-t border-border/40">
                      No subcategories yet.{' '}
                      <button onClick={() => openModal('add-sub', cat.id)} className="text-accent font-medium hover:underline">
                        Add one
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">{modalTitle}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Name</label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder={modalMode.includes('sub') ? 'e.g. GSTR-1' : 'e.g. GST'}
                className="rounded-lg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Description</label>
              <Input
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                placeholder="Brief description"
                className="rounded-lg"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)} className="rounded-lg">Cancel</Button>
            <Button onClick={handleSave} className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground rounded-lg hover:shadow-lg">
              {modalMode.startsWith('edit') ? 'Update' : 'Create'}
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
            {deleteTarget?.subId
              ? 'Are you sure you want to delete this subcategory? This action cannot be undone.'
              : 'Are you sure you want to delete this category and all its subcategories? This action cannot be undone.'}
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)} className="rounded-lg">Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete} className="rounded-lg">Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </HostAdminLayout>
  );
};

export default HostCategoriesPage;
