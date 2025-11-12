// client/src/pages/sales-reps.tsx

import { useMemo, useState } from "react";
import { useCRM } from "@/state/crmStore";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DataTable } from "@/components/data-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const columns = [
  { key: "repId", label: "Rep ID", sortable: true },
  { key: "name", label: "Name", sortable: false },
  { key: "email", label: "Email", sortable: true },
  { key: "phone", label: "Phone", sortable: false },
  { key: "territory", label: "Territory", sortable: true },
  { key: "quota", label: "Quota", sortable: true },
  { key: "achieved", label: "Achieved", sortable: true },
  { key: "performance", label: "Performance", sortable: true },
  { key: "commission", label: "Commission", sortable: true },
  { key: "actions", label: "Actions", sortable: false },
  { key: "status", label: "Status", sortable: true },
];

const fmt = (n: number) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(
    Number(n || 0)
  );

const initials = (s: string) =>
  (s || "")
    .trim()
    .split(/\s+/)
    .map((p) => p[0]?.toUpperCase())
    .slice(0, 2)
    .join("") || "NA";

export default function SalesReps() {
  const {
    state: { salesReps },
    actions: { setQuota },
  } = useCRM();

  const [openQuota, setOpenQuota] = useState(false);
  const [quotaValue, setQuotaValue] = useState<number>(0);
  const [quotaRep, setQuotaRep] = useState<string | null>(null);

  const handleOpenQuota = (repId: string, current: number) => {
    setQuotaRep(repId);
    setQuotaValue(Number(current || 0));
    setOpenQuota(true);
  };

  const handleUpdateQuota = (e: React.FormEvent) => {
    e.preventDefault();
    if (quotaRep) setQuota(quotaRep, Number(quotaValue));
    setOpenQuota(false);
  };

  // Optional: lightweight add dialog (UI only). Hook up to store later if needed.
  const [openAdd, setOpenAdd] = useState(false);
  const handleAdd = () => setOpenAdd(true);
  const handleEdit = (rep: any) => console.log("Edit sales rep:", rep);
  const handleDelete = (rep: any) => console.log("Delete sales rep:", rep);

  const tableRows = useMemo(
    () =>
      (salesReps || []).map((row: any) => {
        const quotaNum = Number(row.quota || 0);
        const achievedNum = Number(row.achieved || 0);
        const pct = quotaNum > 0 ? Math.round((achievedNum / quotaNum) * 100) : 0;

        return {
          ...row,
          name: (
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">{initials(row.name)}</AvatarFallback>
              </Avatar>
              <span>{row.name}</span>
            </div>
          ),
          quota: fmt(quotaNum),
          achieved: fmt(achievedNum),
          commission: fmt(Number(row.commission || 0)),
          performance: (
            <div className="flex items-center gap-2">
              <div className="min-w-[56px] text-right">{pct}%</div>
              <div className="h-2 w-24 bg-muted rounded">
                <div
                  className="h-2 bg-primary rounded"
                  style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                />
              </div>
            </div>
          ),
          status: (
            <Badge variant={pct >= 80 ? "default" : "secondary"}>{row.status || (pct >= 80 ? "On Track" : "At Risk")}</Badge>
          ),
          actions: (
            <Button
              data-testid="button-set-quota"
              variant="outline"
              size="sm"
              onClick={() => handleOpenQuota(row.repId, quotaNum)}
            >
              Set Quota
            </Button>
          ),
        };
      }),
    [salesReps]
  );

  return (
    <>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-semibold">Sales Representatives</h1>
          <p className="text-sm text-muted-foreground">Manage performance, quotas, and commissions</p>
        </div>
        <Button onClick={handleAdd}>New Sales Rep</Button>
      </div>

      {/* Table */}
      <DataTable title="" description="" columns={columns} data={tableRows as any[]} />

      {/* Quota Dialog */}
      <Dialog open={openQuota} onOpenChange={setOpenQuota}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Quota</DialogTitle>
          </DialogHeader>
          <form className="grid gap-3" onSubmit={handleUpdateQuota}>
            <div className="grid gap-1">
              <Label htmlFor="quota">Quota (USD)</Label>
              <Input
                id="quota"
                type="number"
                value={Number.isFinite(quotaValue) ? quotaValue : 0}
                onChange={(e) => setQuotaValue(Number(e.target.value))}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpenQuota(false)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Dialog (UI only for now) */}
      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Sales Rep</DialogTitle>
          </DialogHeader>

          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              // Wire to store later if desired
              setOpenAdd(false);
            }}
          >
            <div className="grid gap-1">
              <Label htmlFor="rep-name">Name</Label>
              <Input id="rep-name" placeholder="e.g., Sarah Johnson" />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="rep-email">Email</Label>
              <Input id="rep-email" type="email" placeholder="name@company.com" />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="rep-territory">Territory</Label>
              <Input id="rep-territory" placeholder="e.g., North Luzon" />
            </div>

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
