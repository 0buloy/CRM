import { useEffect, useState } from "react";
import FormRenderer from "@/components/form/FormRenderer";
import { INTERACTION_FIELDS } from "@/config/fields";
import { loadCollection, saveCollection } from "@/lib/storage";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable } from "@/components/data-table";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

// --- Fallback sample data (plain values) ---
const interactionsData = [
  {
    interactionId: "INT-0000001-SJ",
    type: "Meeting",
    with: "John Davis (TechCorp)",
    subject: "Azure Migration Discussion",
    notes: "Discussed timeline and resource requirements",
    date: "2025-01-03",
    time: "14:30",
    loggedBy: "Sarah Johnson",
    relatedTo: "OPP-0000001-SJ",
  },
  {
    interactionId: "INT-0000002-MC",
    type: "Email",
    with: "Anna Martinez (Global Logistics)",
    subject: "Pricing follow-up",
    notes: "Sent revised pricing sheet",
    date: "2025-01-05",
    time: "09:15",
    loggedBy: "Mike Chen",
    relatedTo: "OPP-0000002-MC",
  },
  {
    interactionId: "INT-0000003-ER",
    type: "Call",
    with: "Robert Kim (FinServe)",
    subject: "Security scoping",
    notes: "Validated scope and next steps",
    date: "2024-12-30",
    time: "11:30",
    loggedBy: "Emily Rodriguez",
    relatedTo: "LEAD-0000003-ER",
  },
];

const columns = [
  { key: "interactionId", label: "ID",          sortable: true },
  { key: "type",          label: "Type",        sortable: true },
  { key: "with",          label: "With",        sortable: true },
  { key: "subject",       label: "Subject",     sortable: true },
  { key: "date",          label: "Date",        sortable: true },
  { key: "time",          label: "Time",        sortable: true },
  { key: "loggedBy",      label: "Logged By",   sortable: true },
  { key: "relatedTo",     label: "Related To",  sortable: true },
];

export default function Interactions() {
  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});
  const [rows, setRows] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Load from localStorage, fallback to sample data
  useEffect(() => {
    const initial = loadCollection<any>("interactions");
    setRows(initial.length ? initial : interactionsData);
  }, []);

  const handleAdd = () => {
    // defaults from schema + today/now convenience
    const defaults = INTERACTION_FIELDS.reduce((acc, f) => {
      if (f.defaultValue !== undefined) acc[f.id] = f.defaultValue;
      return acc;
    }, {} as Record<string, any>);

    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const hhmm = now.toTimeString().slice(0, 5);

    setForm({
      ...defaults,
      date: today,
      time: hhmm,
    });
    setOpenAdd(true);
  };

  const handleEdit = (row: any) => {
    console.log("Edit interaction:", row);
  };

  const handleDelete = (row: any) => {
    console.log("Delete interaction:", row);
  };

  const filtered = rows.filter((r) => {
    const q = searchTerm.toLowerCase();
    return (
      r.interactionId.toLowerCase().includes(q) ||
      r.with.toLowerCase().includes(q) ||
      r.subject.toLowerCase().includes(q) ||
      r.type.toLowerCase().includes(q) ||
      (r.relatedTo || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Interactions</h1>
          <p className="text-sm text-muted-foreground">Track all customer communications and touchpoints</p>
        </div>
        <Button onClick={handleAdd}>Log Interaction</Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search interactions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Table */}
      <DataTable
        title=""
        description=""
        columns={columns}
        data={filtered}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Add dialog */}
      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent className="max-w-2xl w-full p-6">
          <DialogHeader>
            <DialogTitle>Log New Interaction</DialogTitle>
          </DialogHeader>

          {/* Scroll body so buttons stay visible */}
          <div className="max-h-[70vh] overflow-y-auto pr-1">
            <form
              id="interaction-form"
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();

                const newRow = {
                  interactionId: `INT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
                  type: form.type ?? "Meeting",
                  with: form.withName ?? "",
                  subject: form.subject ?? "",
                  notes: form.notes ?? "",
                  date: form.date ?? "",
                  time: form.time ?? "",
                  loggedBy: form.loggedBy ?? "",
                  relatedTo: form.relatedTo ?? "",
                };

                const next = [newRow, ...rows];
                setRows(next);
                saveCollection("interactions", next);
                setOpenAdd(false);
              }}
            >
              {/* two-column layout */}
              <FormRenderer columns={2} fields={INTERACTION_FIELDS} value={form} onChange={setForm} />

              <div className="h-2" />
            </form>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={() => setOpenAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" form="interaction-form">
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
