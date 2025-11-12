// client/src/pages/contacts.tsx

import { useEffect, useState } from "react";
import FormRenderer from "@/components/form/FormRenderer";
import { useFields } from "@/state/crmStore";
import { loadCollection, saveCollection } from "@/lib/storage";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable } from "@/components/data-table";

// --- Sample data (plain values) used as fallback if nothing in storage ---
const contactsData = [
  {
    contactId: "CON-0000001-JS",
    fullName: "Jane Smith",
    email: "jane.smith@contoso.com",
    phone: "+63 917 000 0001",
    accountName: "Contoso Ltd.",
    title: "IT Manager",
    owner: "Sarah Johnson",
    lastActivity: "2 days ago",
  },
  {
    contactId: "CON-0000002-RK",
    fullName: "Ryan Kim",
    email: "ryan.kim@fabrikam.com",
    phone: "+63 917 000 0002",
    accountName: "Fabrikam",
    title: "Procurement Lead",
    owner: "Mike Chen",
    lastActivity: "1 week ago",
  },
];

const columns = [
  { key: "contactId",   label: "Contact ID",    sortable: true },
  { key: "fullName",    label: "Full Name",     sortable: true },
  { key: "email",       label: "Email",         sortable: true },
  { key: "phone",       label: "Phone",         sortable: false },
  { key: "accountName", label: "Account",       sortable: true },
  { key: "title",       label: "Title/Role",    sortable: true },
  { key: "owner",       label: "Owner",         sortable: true },
  { key: "lastActivity",label: "Last Activity", sortable: true },
];

export default function Contacts() {
  const FIELDS = useFields("contacts");

  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});
  const [rows, setRows] = useState<any[]>([]);

  // Load from localStorage, fallback to sample data
  useEffect(() => {
    const initial = loadCollection<any>("contacts");
    setRows(initial.length ? initial : contactsData);
  }, []);

  const handleAdd = () => {
    // defaults from configurable schema (if any)
    const defaults = FIELDS.reduce((acc, f) => {
      if (f.defaultValue !== undefined) acc[f.id] = f.defaultValue;
      return acc;
    }, {} as Record<string, any>);
    setForm(defaults);
    setOpenAdd(true);
  };

  const handleEdit = (row: any) => {
    console.log("Edit contact:", row);
  };

  const handleDelete = (row: any) => {
    console.log("Delete contact:", row);
  };

  return (
    <>
      <DataTable
        title="Contacts"
        description="Manage individual contacts within your accounts"
        columns={columns}
        data={rows}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchPlaceholder="Search contacts..."
      />

      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Contact</DialogTitle>
          </DialogHeader>

          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();

              const newRow = {
                contactId: `CON-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
                fullName: form.fullName ?? "",
                email: form.email ?? "",
                phone: form.phone ?? "",
                accountName: form.accountName ?? "",
                title: form.title ?? "",
                owner: form.owner ?? "",
                lastActivity: "Today",
              };

              const next = [newRow, ...rows];
              setRows(next);
              saveCollection("contacts", next);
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
