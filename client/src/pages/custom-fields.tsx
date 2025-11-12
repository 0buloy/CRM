// client/src/pages/custom-fields.tsx
import { useMemo, useState } from "react";
import { useCRM, useFields } from "@/state/crmStore";
import type { FieldDef, FieldOption } from "@/state/crmStore";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ArrowDown, ArrowUp, Edit, Plus, Trash2 } from "lucide-react";

type Entity = "accounts" | "contacts" | "opportunities" | "leads" | "products";

type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "email"
  | "tel"
  | "select"
  | "date"
  | "time"
  | "checkbox";

const FIELD_TYPES: FieldType[] = [
  "text","textarea","number","email","tel","select","date","time","checkbox"
];

export default function CustomFields() {
  const [entity, setEntity] = useState<Entity>("accounts");
  const fields = useFields(entity) as FieldDef[];
  const { actions, state } = useCRM();
  const lookups = state.lookupCategories;

  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState<null | string>(null);

  const current = useMemo(() => fields, [fields]);

  // form state
  const [id, setId] = useState("");
  const [label, setLabel] = useState("");
  const [type, setType] = useState<FieldType>("text");
  const [required, setRequired] = useState(false);
  const [placeholder, setPlaceholder] = useState("");
  const [optionsRaw, setOptionsRaw] = useState("");
  const [useLookup, setUseLookup] = useState<"static" | "lookup">("static");
  const [lookupId, setLookupId] = useState<string>("");

  const resetForm = () => {
    setId(""); setLabel(""); setType("text"); setRequired(false);
    setPlaceholder(""); setOptionsRaw(""); setUseLookup("static"); setLookupId("");
  };

  const openAddForm = () => { resetForm(); setOpenAdd(true); };

  const openEditForm = (f: FieldDef) => {
    setId(f.id);
    setLabel(f.label);
    setType(f.type as FieldType);
    setRequired(!!f.required);
    setPlaceholder(f.placeholder ?? "");

    if (f.lookupId) {
      setUseLookup("lookup");
      setLookupId(f.lookupId);
      setOptionsRaw("");
    } else {
      setUseLookup("static");
      const opts = (f.options as FieldOption[] | undefined) ?? [];
      setOptionsRaw(opts.map((o) => o.value ?? o.label).join(", "));
      setLookupId("");
    }

    setOpenEdit(f.id);
  };

  const toOptions = (raw: string): FieldOption[] =>
    raw.split(",").map((s) => s.trim()).filter(Boolean).map((v) => ({ label: v, value: v }));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const base: FieldDef = {
      id: id || label.trim().toLowerCase().replace(/\s+/g, "-"),
      label: label || id,
      type,
      required: required || undefined,
      ...(placeholder ? { placeholder } : {}),
    };

    const newField: FieldDef =
      type === "select"
        ? (useLookup === "lookup"
            ? { ...base, lookupId }
            : { ...base, options: toOptions(optionsRaw) })
        : base;

    actions.addField(entity, newField as any);
    setOpenAdd(false);
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const patch: Partial<FieldDef> =
      type === "select"
        ? (useLookup === "lookup"
            ? { label, type, required: required || undefined, placeholder: placeholder || undefined, lookupId, options: undefined }
            : { label, type, required: required || undefined, placeholder: placeholder || undefined, lookupId: undefined, options: toOptions(optionsRaw) })
        : { label, type, required: required || undefined, placeholder: placeholder || undefined, lookupId: undefined };

    actions.updateField(entity, id, patch as any);
    setOpenEdit(null);
  };

  const move = (idx: number, dir: "up" | "down") => {
    const to = dir === "up" ? idx - 1 : idx + 1;
    if (to < 0 || to >= current.length) return;
    actions.moveField(entity, idx, to);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Custom Fields</h1>
        <p className="text-sm text-muted-foreground">Bind select fields to Lookup categories for live, reusable lists.</p>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Entity</CardTitle>
            <CardDescription>Select which record type to configure</CardDescription>
          </div>
          <Select value={entity} onValueChange={(v) => setEntity(v as Entity)}>
            <SelectTrigger className="w-[220px]" data-testid="select-entity">
              <SelectValue placeholder="Choose entity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="accounts">Accounts</SelectItem>
              <SelectItem value="contacts">Contacts</SelectItem>
              <SelectItem value="opportunities">Opportunities</SelectItem>
              <SelectItem value="leads">Leads</SelectItem>
              <SelectItem value="products">Products</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={openAddForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Field
            </Button>
          </div>

          {/* Fields list */}
          <div className="space-y-2">
            {current.map((f, i) => (
              <div key={f.id} className="flex items-center justify-between gap-3 rounded border p-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{f.label}</span>
                    <Badge variant="secondary">{f.type}</Badge>
                    {f.required ? <Badge>required</Badge> : null}
                    {f.type === "select" && f.lookupId ? <Badge>lookup: {f.lookupId}</Badge> : null}
                  </div>
                  {f.placeholder ? (
                    <p className="text-xs text-muted-foreground truncate">Placeholder: {f.placeholder}</p>
                  ) : null}
                  {f.type === "select" && !f.lookupId && Array.isArray(f.options) && f.options.length ? (
                    <p className="text-xs text-muted-foreground truncate">
                      Options: {f.options.map((o) => o.label || o.value).join(", ")}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => move(i, "up")} title="Move up">
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => move(i, "down")} title="Move down">
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => openEditForm(f)}>
                    <Edit className="h-4 w-4 mr-1" /> Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => actions.deleteField(entity, f.id)}
                    data-testid={`delete-${f.id}`}
                  >
                    <Trash2 className="h-4 w-4 mr-1" /> Delete
                  </Button>
                </div>
              </div>
            ))}

            {!current.length && <p className="text-sm text-muted-foreground">No fields yet. Click “Add Field”.</p>}
          </div>
        </CardContent>
      </Card>

      {/* Add Field */}
      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Add Field</DialogTitle></DialogHeader>
          <form className="grid gap-3" onSubmit={handleAdd}>
            <div className="grid gap-1">
              <Label>Field Label</Label>
              <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g., Industry" required />
            </div>
            <div className="grid gap-1">
              <Label>Field ID (auto if empty)</Label>
              <Input value={id} onChange={(e) => setId(e.target.value)} placeholder="industry" />
            </div>
            <div className="grid gap-1">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as FieldType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FIELD_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1">
              <Label>Required</Label>
              <Select value={required ? "yes" : "no"} onValueChange={(v) => setRequired(v === "yes")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="no">No</SelectItem>
                  <SelectItem value="yes">Yes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {type === "select" && (
              <>
                <div className="grid gap-1">
                  <Label>Option Source</Label>
                  <Select value={useLookup} onValueChange={(v) => setUseLookup(v as "static" | "lookup")}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="static">Static list (local)</SelectItem>
                      <SelectItem value="lookup">Lookup category (shared)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {useLookup === "lookup" ? (
                  <div className="grid gap-1">
                    <Label>Lookup Category</Label>
                    <Select value={lookupId} onValueChange={setLookupId}>
                      <SelectTrigger><SelectValue placeholder="Choose category" /></SelectTrigger>
                      <SelectContent>
                        {lookups.map((lk) => (
                          <SelectItem key={lk.id} value={lk.id}>
                            {lk.name} ({lk.id})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <div className="grid gap-1">
                    <Label>Options (comma-separated)</Label>
                    <Input value={optionsRaw} onChange={(e) => setOptionsRaw(e.target.value)} placeholder="Technology, Retail, ..." />
                  </div>
                )}
              </>
            )}

            <div className="grid gap-1">
              <Label>Placeholder</Label>
              <Input value={placeholder} onChange={(e) => setPlaceholder(e.target.value)} placeholder="Shown as hint in inputs" />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpenAdd(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Field */}
      <Dialog open={!!openEdit} onOpenChange={() => setOpenEdit(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit Field</DialogTitle></DialogHeader>
          <form className="grid gap-3" onSubmit={handleEdit}>
            <div className="grid gap-1">
              <Label>Field Label</Label>
              <Input value={label} onChange={(e) => setLabel(e.target.value)} required />
            </div>
            <div className="grid gap-1">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as FieldType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FIELD_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1">
              <Label>Required</Label>
              <Select value={required ? "yes" : "no"} onValueChange={(v) => setRequired(v === "yes")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="no">No</SelectItem>
                  <SelectItem value="yes">Yes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {type === "select" && (
              <>
                <div className="grid gap-1">
                  <Label>Option Source</Label>
                  <Select value={useLookup} onValueChange={(v) => setUseLookup(v as "static" | "lookup")}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="static">Static list (local)</SelectItem>
                      <SelectItem value="lookup">Lookup category (shared)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {useLookup === "lookup" ? (
                  <div className="grid gap-1">
                    <Label>Lookup Category</Label>
                    <Select value={lookupId} onValueChange={setLookupId}>
                      <SelectTrigger><SelectValue placeholder="Choose category" /></SelectTrigger>
                      <SelectContent>
                        {lookups.map((lk) => (
                          <SelectItem key={lk.id} value={lk.id}>
                            {lk.name} ({lk.id})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <div className="grid gap-1">
                    <Label>Options (comma-separated)</Label>
                    <Input value={optionsRaw} onChange={(e) => setOptionsRaw(e.target.value)} />
                  </div>
                )}
              </>
            )}

            <div className="grid gap-1">
              <Label>Placeholder</Label>
              <Input value={placeholder} onChange={(e) => setPlaceholder(e.target.value)} />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpenEdit(null)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
