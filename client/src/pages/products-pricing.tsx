// client/src/pages/products-pricing.tsx

import { useEffect, useState } from "react";
import FormRenderer from "@/components/form/FormRenderer";
import { useFields } from "@/state/crmStore";
import { loadCollection, saveCollection } from "@/lib/storage";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable } from "@/components/data-table";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

// --- Fallback sample data (plain values) ---
const productsData = [
  {
    productId: "PRD-0000001-AZR",
    productName: "Azure Subscription – Base",
    sku: "AZR-BASE-001",
    category: "Cloud Services",
    currency: "USD",
    unitPrice: 2500,
    unitCost: 1800,
    isRecurring: true,
    billingCycle: "Monthly",
    status: "Active",
    discountable: true,
    description: "Baseline Azure consumption. Markup 38.9% from cost.",
  },
  {
    productId: "PRD-0000002-CONS",
    productName: "Consulting – Senior Engineer (per day)",
    sku: "CONS-SR-01",
    category: "Consulting",
    currency: "USD",
    unitPrice: 800,
    unitCost: 400,
    isRecurring: false,
    billingCycle: "",
    status: "Active",
    discountable: false,
    description: "Professional services, daily rate.",
  },
];

const columns = [
  { key: "productId",   label: "Product ID",    sortable: true },
  { key: "productName", label: "Name",          sortable: true },
  { key: "sku",         label: "SKU",           sortable: true },
  { key: "category",    label: "Category",      sortable: true },
  { key: "currency",    label: "Curr",          sortable: true },
  { key: "unitPrice",   label: "Price",         sortable: true },
  { key: "unitCost",    label: "Cost",          sortable: true },
  { key: "marginPct",   label: "Margin %",      sortable: true },
  { key: "isRecurring", label: "Recurring",     sortable: true },
  { key: "billingCycle",label: "Cycle",         sortable: true },
  { key: "status",      label: "Status",        sortable: true },
];

// Read Default Currency from Config page; fallback to USD
const getSelectedCurrency = (): string => {
  try {
    const raw = localStorage.getItem("settings");
    const s = raw ? JSON.parse(raw) : {};
    return (s?.currency || "USD").toString().toUpperCase();
  } catch {
    return "USD";
  }
};

const fmtMoney = (ccy: string | undefined, n: number) => {
  const code = (ccy || getSelectedCurrency()).toUpperCase();
  return new Intl.NumberFormat(undefined, { style: "currency", currency: code, maximumFractionDigits: 0 }).format(
    Number(n || 0)
  );
};

export default function ProductsPricing() {
  // Use configurable field definitions from the store
  const FIELDS = useFields("products");

  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});
  const [rows, setRows] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Load data (localStorage → fallback sample)
  useEffect(() => {
    const initial = loadCollection<any>("products");
    setRows(initial.length ? initial : productsData);
  }, []);

  const handleAdd = () => {
    const defaults = FIELDS.reduce((acc, f) => {
      if (f.defaultValue !== undefined) acc[f.id] = f.defaultValue;
      return acc;
    }, {} as Record<string, any>);
    setForm(defaults);
    setOpenAdd(true);
  };

  const filtered = rows.filter((r) => {
    const q = searchTerm.toLowerCase();
    return (
      (r.productId || "").toLowerCase().includes(q) ||
      (r.productName || "").toLowerCase().includes(q) ||
      (r.sku || "").toLowerCase().includes(q) ||
      (r.category || "").toLowerCase().includes(q)
    );
  });

  const present = (row: any) => {
    const price = Number(row.unitPrice || 0);
    const cost = Number(row.unitCost || 0);
    const marginPct = price > 0 ? Math.round(((price - cost) / price) * 100) : 0;

    return {
      ...row,
      unitPrice: fmtMoney(row.currency, price),
      unitCost: fmtMoney(row.currency, cost),
      marginPct: `${marginPct}%`,
      isRecurring: row.isRecurring ? "Yes" : "No",
      billingCycle: row.isRecurring ? (row.billingCycle || "Monthly") : "",
    };
  };

  const tableRows = filtered.map(present);

  // Conditionally show Billing Cycle only when isRecurring is true
  const dynamicFields = FIELDS.filter((f) => (f.id === "billingCycle" ? !!form.isRecurring : true));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Products &amp; Pricing</h1>
          <p className="text-sm text-muted-foreground">Catalog of sellable items and rates</p>
        </div>
        <Button onClick={handleAdd} data-testid="button-add-product">
          Add Product
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Table */}
      <DataTable title="" description="" columns={columns} data={tableRows} />

      {/* Add dialog */}
      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent className="max-w-3xl w-full p-6 z-50">
          <DialogHeader>
            <DialogTitle>Add Product</DialogTitle>
          </DialogHeader>

          <div className="max-h-[70vh] overflow-y-auto pr-1">
            <form
              id="product-form"
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();

                const unitPrice = Number(form.unitPrice || 0);
                const unitCost = Number(form.unitCost || 0);

                const newRow = {
                  productId: `PRD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
                  productName: form.productName ?? "",
                  sku: form.sku ?? "",
                  category: form.category ?? "",
                  currency: (form.currency || getSelectedCurrency()).toUpperCase(),
                  unitPrice,
                  unitCost,
                  isRecurring: !!form.isRecurring,
                  billingCycle: form.isRecurring ? (form.billingCycle || "Monthly") : "",
                  status: form.status ?? "Active",
                  discountable: !!form.discountable,
                  description: form.description ?? "",
                };

                const next = [newRow, ...rows];
                setRows(next);
                saveCollection("products", next);
                setOpenAdd(false);
              }}
            >
              {/* Use configurable fields */}
              <FormRenderer columns={2} fields={dynamicFields} value={form} onChange={setForm} />
              <div className="h-2" />
            </form>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={() => setOpenAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" form="product-form">
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
