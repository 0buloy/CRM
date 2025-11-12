// client/src/pages/lookup.tsx
import { useState } from "react";
import { useCRM } from "@/state/crmStore";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function Lookup() {
  const {
    state: { lookupCategories = [] },
    actions: {
      addLookupCategory,
      updateLookupCategory,
      deleteLookupCategory,
      addLookupOption,
      deleteLookupOption,
    },
  } = useCRM();

  // --- Create category dialog state ---
  const [openAdd, setOpenAdd] = useState(false);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const id = `lkp-${catName.trim().toLowerCase().replace(/\s+/g, "-")}`;
    addLookupCategory({
      id,
      name: catName.trim(),
      description: catDesc.trim() || undefined,
      options: [],
    });
    setOpenAdd(false);
    setCatName("");
    setCatDesc("");
  };

  // --- Option handlers (use correct store actions) ---
  const handleAddOption = (categoryId: string) => {
    const value = prompt("New option");
    if (value && value.trim()) addLookupOption(categoryId, value.trim());
  };

  const handleEditOption = (categoryId: string, option: string) => {
    const value = prompt("Edit option", option);
    if (!value || value.trim() === option) return;

    // Build a new options array and patch the category via updateLookupCategory
    const cat = lookupCategories.find((c) => c.id === categoryId);
    if (!cat) return;
    const next = (cat.options || []).map((o) => (o === option ? value.trim() : o));
    updateLookupCategory(categoryId, { options: next });
  };

  const handleDeleteOption = (categoryId: string, option: string) => {
    if (confirm("Delete option?")) deleteLookupOption(categoryId, option);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Lookup Management</h1>
          <p className="text-sm text-muted-foreground">
            Centralize dropdown values (Industries, Service Lines, Stages, etc.)
          </p>
        </div>
        <Button onClick={() => setOpenAdd(true)} data-testid="button-add-category">
          <Plus className="h-4 w-4 mr-2" />
          New Category
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {(lookupCategories || []).map((category) => (
          <Card key={category.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <div>
                <CardTitle>{category.name}</CardTitle>
                {category.description ? (
                  <CardDescription>{category.description}</CardDescription>
                ) : null}
                <CardDescription className="mt-1 text-xs">
                  ID: <code className="text-muted-foreground">{category.id}</code>
                </CardDescription>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => deleteLookupCategory(category.id)}
                data-testid={`delete-${category.id}`}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(category.options || []).length ? (
                  category.options!.map((opt) => (
                    <span key={opt} className="inline-flex items-center gap-1">
                      <Badge variant="secondary">{opt}</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${opt}`}
                        onClick={() => handleEditOption(category.id, opt)}
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${opt}`}
                        onClick={() => handleDeleteOption(category.id, opt)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No options yet.</p>
                )}
              </div>

              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddOption(category.id)}
                  data-testid={`add-option-${category.id}`}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Option
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Category */}
      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>New Lookup Category</DialogTitle>
          </DialogHeader>
          <form className="grid gap-3" onSubmit={handleCreateCategory}>
            <div className="grid gap-1">
              <Label>Name</Label>
              <Input
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Industries"
                required
              />
            </div>
            <div className="grid gap-1">
              <Label>Description</Label>
              <Input
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Optional description"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpenAdd(false)}>
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
