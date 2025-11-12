import { useEffect, useState } from "react";
import FormRenderer from "@/components/form/FormRenderer";
import { loadCollection, saveCollection } from "@/lib/storage";
import { useFields } from "@/state/crmStore";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";

const accountsData = [
  { accountId: "ACC-0000001-SJ", accountName: "TechCorp Solutions", accountOwner: "Sarah Johnson", industry: "Technology",
    employees: "250-500", revenue: 12000000, health: "Healthy", lastActivity: "2 days ago" },
  { accountId: "ACC-0000002-MC", accountName: "Global Logistics Inc", accountOwner: "Mike Chen", industry: "Logistics",
    employees: "500-1000", revenue: 45000000, health: "At Risk", lastActivity: "1 week ago" },
  { accountId: "ACC-0000003-ER", accountName: "FinServe Partners", accountOwner: "Emily Rodriguez", industry: "Financial Services",
    employees: "100-250", revenue: 8500000, health: "Healthy", lastActivity: "Yesterday" },
];

const columns = [
  { key: "accountId", label: "Account ID", sortable: true },
  { key: "accountName", label: "Account Name", sortable: true },
  { key: "accountOwner", label: "Owner", sortable: true },
  { key: "industry", label: "Industry", sortable: true },
  { key: "employees", label: "Employees", sortable: false },
  { key: "revenue", label: "Revenue", sortable: true },
  { key: "health", label: "Health", sortable: false },
  { key: "lastActivity", label: "Last Activity", sortable: true },
];

function present(row: any) {
  const healthClass =
    row.health === "Healthy" ? "bg-green-500" :
    row.health === "At Risk" ? "bg-yellow-500" : "bg-gray-500";

  return {
    ...row,
    revenue: typeof row.revenue === "number" ? `$${row.revenue.toLocaleString()}` : row.revenue,
    health: <Badge variant="default" className={healthClass}>{row.health}</Badge>,
  };
}

export default function Accounts() {
  const FIELDS = useFields("accounts"); // <-- pulls live field defs (with lookupId)
  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});
  const [rows, setRows] = useState<any[]>([]);

  useEffect(() => {
    const initial = loadCollection<any>("accounts");
    setRows(initial.length ? initial : accountsData);
  }, []);

  const tableRows = rows.map(present);

  const handleAdd = () => {
    const defaults = (FIELDS || []).reduce((acc: Record<string, any>, f) => {
      if (f.defaultValue !== undefined) acc[f.id] = f.defaultValue;
      return acc;
    }, {});
    setForm(defaults);
    setOpenAdd(true);
  };

  return (
    <>
      <DataTable
        title="Accounts"
        description="Manage your company accounts and organizations"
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

          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const newRow = {
                accountId: `ACC-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
                accountName: form.accountName ?? "",
                accountOwner: form.owner ?? "",
                industry: form.industry ?? "",
                employees: form.employees ?? "",
                revenue: form.revenue ? Number(form.revenue) : 0,
                health: form.health ?? "Healthy",
                lastActivity: "Today",
              };
              const next = [newRow, ...rows];
              setRows(next);
              saveCollection("accounts", next);
              setOpenAdd(false);
            }}
          >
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
