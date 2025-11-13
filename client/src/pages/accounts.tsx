import { useEffect, useState } from "react";
import FormRenderer from "@/components/form/FormRenderer";
import { loadCollection, saveCollection } from "@/lib/storage";
import { useFields } from "@/state/crmStore";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";

export default function Accounts() {
  const FIELDS = useFields("accounts"); // dynamically pulls live custom fields
  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});
  const [rows, setRows] = useState<any[]>([]);

  // Load saved accounts from storage
  useEffect(() => {
    const saved = loadCollection<any>("accounts");
    setRows(saved);
  }, []);

  // Dynamically create table columns from FIELDS
  const columns = (FIELDS || []).map((f) => ({
    key: f.id,
    label: f.label,
    sortable: true,
  }));

  // Dynamic presentation (customizes certain field types)
  const present = (row: Record<string, any>) => {
    const transformed: Record<string, any> = { ...row };
    for (const f of FIELDS || []) {
      if (f.type === "number" && typeof transformed[f.id] === "number") {
        transformed[f.id] = transformed[f.id].toLocaleString();
      } else if (f.id === "health") {
        const healthClass =
          transformed[f.id] === "Healthy" ? "bg-green-500" :
          transformed[f.id] === "At Risk" ? "bg-yellow-500" :
          "bg-gray-500";
        transformed[f.id] = <Badge variant="default" className={healthClass}>{row[f.id]}</Badge>;
      }
    }
    return transformed;
  };

  const tableRows = rows.map(present);

  const handleAdd = () => {
    // Initialize form with default values from field definitions
    const defaults = (FIELDS || []).reduce((acc: Record<string, any>, f) => {
      if (f.defaultValue !== undefined) acc[f.id] = f.defaultValue;
      return acc;
    }, {});
    setForm(defaults);
    setOpenAdd(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRow = {
      id: crypto.randomUUID(),
      ...form, // include all form fields dynamically
    };
    const next = [newRow, ...rows];
    setRows(next);
    saveCollection("accounts", next);
    setOpenAdd(false);
  };

  return (
    <>
      <DataTable
        title="Accounts"
        description="Manage your company accounts dynamically"
        columns={columns}
        data={tableRows}
        onAdd={handleAdd}
        onEdit={(r) => console.log("Edit", r)}
        onDelete={(r) => console.log("Delete", r)}
        searchPlaceholder="Search accounts..."
      />

      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Account</DialogTitle>
          </DialogHeader>

          <form className="grid gap-4" onSubmit={handleSubmit}>
            <FormRenderer fields={FIELDS} value={form} onChange={setForm} />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpenAdd(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
