import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { FolderOpen, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface Category {
  id: string;
  name: string;
  subCategories: { id: string; name: string }[];
}

interface CategorySelectorProps {
  categories: Category[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

const CategorySelector = ({ categories, selected, onChange }: CategorySelectorProps) => {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (name: string) => {
    onChange(
      selected.includes(name)
        ? selected.filter(s => s !== name)
        : [...selected, name]
    );
  };

  const toggleExpand = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-1 max-h-48 overflow-y-auto border border-border rounded-lg p-2 bg-muted/20">
      {categories.map(cat => (
        <div key={cat.id}>
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted/40 transition-colors">
            {cat.subCategories.length > 0 ? (
              <button
                type="button"
                onClick={() => toggleExpand(cat.id)}
                className="text-muted-foreground hover:text-foreground shrink-0"
              >
                {expanded.has(cat.id) ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            ) : (
              <span className="w-3.5" />
            )}
            <Checkbox
              checked={selected.includes(cat.name)}
              onCheckedChange={() => toggle(cat.name)}
              id={`cat-${cat.id}`}
            />
            <label htmlFor={`cat-${cat.id}`} className="text-sm font-medium cursor-pointer flex items-center gap-1.5 flex-1">
              <FolderOpen className="w-3.5 h-3.5 text-accent" />
              {cat.name}
            </label>
          </div>
          {expanded.has(cat.id) && cat.subCategories.length > 0 && (
            <div className="ml-8 space-y-0.5">
              {cat.subCategories.map(sub => (
                <div key={sub.id} className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-muted/40 transition-colors">
                  <Checkbox
                    checked={selected.includes(sub.name)}
                    onCheckedChange={() => toggle(sub.name)}
                    id={`sub-${sub.id}`}
                  />
                  <label htmlFor={`sub-${sub.id}`} className="text-xs cursor-pointer flex-1">{sub.name}</label>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-2 px-1 border-t border-border mt-2">
          {selected.map(s => (
            <Badge key={s} variant="secondary" className="text-[10px] cursor-pointer" onClick={() => toggle(s)}>
              {s} ×
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategorySelector;
