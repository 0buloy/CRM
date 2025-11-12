// client/src/pages/opportunities.tsx

import { useEffect, useState } from "react";
import { useCRM, useFields } from "@/state/crmStore";

import FormRenderer from "@/components/form/FormRenderer";
import { loadCollection, saveCollection } from "@/lib/storage";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable } from "@/components/data-table";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const columns = [
  { key: "opportunityId", label: "Opportunity ID", sortable: true },
  { key: "opportunityName", label: "Opportunity Name", sortable: true },
  { key: "accountName", label: "Account", sortable: true },
  { key: "serviceLine", label: "Service Line", sortable: true },
  { key: "stage", label: "Stage", sortable: true },
  { key: "probability", label: "Probability", sortable: true },
  { key: "estCloseDate", label: "Est Close", sortable: true },
  { key: "valueOneTime", label: "One-time", sortable: true },
  { key: "valueRecurring", label: "Recurring/mo", sortable: true },
  { key: "termMonths", label: "Term (m)", sortable: true },
  { key: "totalContractValue", label: "TCV", sortable: true },
  { key: "weightedForecast", label: "Weighted FC", sortable: true },
  { key: "owner", label: "Owner", sortable: true },
  { key: "nextStepDueDate", label: "Next Step Due", sortable: true },
  { key: "actions", label: "Actions", sortable: false },
];

// Read the default currency from settings (Config page). Fallback to USD.
const getSelectedCurrency = (): string => {
  try {
    const raw = localStorage.getItem("settings");
    const s = raw ? JSON.parse(raw) : {};
    return (s?.currency || "USD").toString().toUpperCase();
  } catch {
    return "USD";
  }
};

export default function Opportunities() {
  const {
    state: { opportunities },
    actions: { addOpportunity, closeOpportunityWon },
  } = useCRM();

  const FIELDS = useFields("opportunities");
  const CURRENCY = getSelectedCurrency();
  const fmt = (n: number) =>
    new Intl.NumberFormat(undefined, { style: "currency", currency: CURRENCY, maximumFractionDigits: 0 }).format(
      Number(n || 0)
    );

  const closeWon = (id: string) => closeOpportunityWon(id);

  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});
  const [rows, setRows] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Bootstrap from localStorage once (if any), then rely on store
  useEffect(() => {
    const initial = loadCollection<any>("opportunities");
    if (initial?.length) {
      initial.forEach((o: any) => addOpportunity(o));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep table rows in sync with global store and persist
  useEffect(() => {
    setRows(opportunities as any[]);
    saveCollection("opportunities", opportunities as any[]);
  }, [opportunities]);

  const handleAdd = () => {
    const defaults = FIELDS.reduce((acc, f) => {
      if (f.defaultValue !== undefined) acc[f.id] = f.defaultValue;
      return acc;
    }, {} as Record<string, any>);
    setForm(defaults);
    setOpenAdd(true);
  };

  const present = (row: any) => ({
    ...row,
    probability: `${row.probability}%`,
    valueOneTime: fmt(Number(row.valueOneTime || 0)),
    valueRecurring: fmt(Number(row.valueRecurring || 0)),
    totalContractValue: fmt(Number(row.totalContractValue || 0)),
    weightedForecast: fmt(Number(row.weightedForecast || 0)),
    actions: (
      <div className="flex gap-2">
        <Button data-testid="button-close-won" size="sm" onClick={() => closeWon(row.opportunityId)}>
          Close Won
        </Button>
      </div>
    ),
  });

  const filtered = rows.filter((r) => {
    const q = searchTerm.toLowerCase();
    return (
      (r.opportunityName || "").toLowerCase().includes(q) ||
      (r.accountName || "").toLowerCase().includes(q) ||
      (r.opportunityId || "").toLowerCase().includes(q)
    );
  });

  const tableRows = filtered.map(present);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Opportunities</h1>
          <p className="text-sm text-muted-foreground">Sales pipeline and deal tracking</p>
        </div>
        <Button onClick={handleAdd}>New Opportunity</Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search opportunities..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      <DataTable title="" description="" columns={columns} data={tableRows} />

      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent className="max-w-3xl w-full p-6">
          <DialogHeader>
            <DialogTitle>Add New Opportunity</DialogTitle>
          </DialogHeader>

          <div className="max-h-[70vh] overflow-y-auto pr-1">
            <form
              id="opportunity-form"
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();

                const one = Number(form.valueOneTime || 0);
                const rec = Number(form.valueRecurring || 0);
                const term = Number(form.termMonths || 0);
                const tcv = one + rec * term;
                const prob = Math.max(0, Math.min(100, Number(form.probability || 0)));
                const weighted = Math.round(tcv * (prob / 100));

                const newRow = {
                  opportunityId: `OPP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
                  opportunityName: form.opportunityName ?? "",
                  accountName: form.accountName ?? "",
                  serviceLine: form.serviceLine ?? "",
                  primaryContact: form.primaryContact ?? "",
                  stage: form.stage ?? "Qualification",
                  createdDate: new Date().toISOString().slice(0, 10),
                  probability: prob,
                  estCloseDate: form.estCloseDate ?? "",
                  valueOneTime: one,
                  valueRecurring: rec,
                  termMonths: term,
                  totalContractValue: tcv,
                  weightedForecast: weighted,
                  expectedMarginPercent: Number(form.expectedMarginPercent || 0),
                  discountPercent: Number(form.discountPercent || 0),
                  owner: form.owner ?? "",
                  nextStep: form.nextStep ?? "",
                  nextStepDueDate: form.nextStepDueDate ?? "",
                  lastActivity: "Today",
                };

                addOpportunity(newRow);
                setOpenAdd(false);
              }}
            >
              {/* Use configurable fields */}
              <FormRenderer columns={2} fields={FIELDS} value={form} onChange={setForm} />
              <div className="h-2" />
            </form>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={() => setOpenAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" form="opportunity-form">
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
