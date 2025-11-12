// client/src/pages/leads.tsx

import { useEffect, useState } from "react";
import FormRenderer from "@/components/form/FormRenderer";
import { useFields } from "@/state/crmStore";
import { loadCollection, saveCollection } from "@/lib/storage";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable } from "@/components/data-table";

// --- Fallback sample data (plain values) ---
const leadsData = [
  {
    leadId: "LEAD-0000001-JS",
    fullName: "Jane Smith",
    email: "jane.smith@contoso.com",
    phone: "+63 917 000 1001",
    company: "Contoso Ltd.",
    title: "IT Manager",
    source: "Website",
    status: "New",
    owner: "Sarah Johnson",
    lastActivity: "2 days ago",
  },
  {
    leadId: "LEAD-0000002-RK",
    fullName: "Ryan Kim",
    email: "ryan.kim@fabrikam.com",
    phone: "+63 917 000 1002",
    company: "Fabrikam",
    title: "Procurement Lead",
    source: "Referral",
    status: "Contacted",
    owner: "Mike Chen",
    lastActivity: "1 week ago",
  },
];

const columns = [
  { key: "leadId",       label: "Lead ID",       sortable: true },
  { key: "fullName",     label: "Full Name",     sortable: true },
  { key: "email",        label: "Email",         sortable: true },
  { key: "phone",        label: "Phone",         sortable: false },
  { key: "company",      label: "Company",       sortable: true },
  { key: "title",        label: "Title/Role",    sortable: true },
  { key: "source",       label: "Source",        sortable: true },
  { key: "status",       label: "Status",        sortable: true },
  { key: "owner",        label: "Owner",         sortable: true },
  { key: "lastActivity", label: "Last Activity", sortable: true },
];

export default function Leads() {
  // Uses the customizable field definitions from the store
  const FIELDS = useFields("leads");

  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});
  const [rows, setRows] = useState<any[]>([]);

  // Load from localStorage, fallback to sample data
  useEffect(() => {
    const initial = loadCollection<any>("leads");
    setRows(initial.length ? initial : leadsData);
  }, []);

  const handleAdd = () => {
    // defaults from configurable schema (status/source defaults)
    const defaults = FIELDS.reduce((acc, f) => {
      if (f.defaultValue !== undefined) acc[f.id] = f.defaultValue;
      return acc;
    }, {} as Record<string, any>);
    setForm(defaults);
    setOpenAdd(true);
  };

  const handleEdit = (row: any) => {
    console.log("Edit lead:", row);
  };

  const handleDelete = (row: any) => {
    console.log("Delete lead:", row);
  };

  return (
    <>
      <DataTable
        title="Leads"
        description="Track and manage unqualified prospects"
        columns={columns}
        data={rows}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchPlaceholder="Search leads..."
      />

      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Lead</DialogTitle>
          </DialogHeader>

          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();

              const newRow = {
                leadId: `LEAD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
                fullName: form.fullName ?? "",
                email: form.email ?? "",
                phone: form.phone ?? "",
                company: form.company ?? "",
                title: form.title ?? "",
                source: form.source ?? "Website",
                status: form.status ?? "New",
                owner: form.owner ?? "",
                lastActivity: "Today",
              };

              const next = [newRow, ...rows];
              setRows(next);
              saveCollection("leads", next);
              setOpenAdd(false);
            }}
          >
            {/* Use configurable fields */}
            <FormRenderer fields={FIELDS} value={form} onChange={setForm} />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpenAdd(false)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
