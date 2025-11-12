// client/src/pages/products.tsx

import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Plus, Eye, Edit, Trash } from "lucide-react";

import { loadCollection } from "@/lib/storage";

// Fallback seed if no local data exists yet (same shape your pricing page saves)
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
    vendor: "Microsoft Azure",
    type: "Software",
  },
  {
    productId: "PRD-0000002-CONS",
    productName: "Consulting – Senior Engineer (per day)",
    sku: "CONS-SR-01",
    category: "Services",
    currency: "USD",
    unitPrice: 800,
    unitCost: 400,
    isRecurring: false,
    billingCycle: "",
    status: "Active",
    discountable: false,
    description: "Professional services, daily rate.",
    vendor: "Internal",
    type: "Consulting",
  },
];

const CATEGORIES = ["All Products", "Software & Cloud", "Hardware", "Services"] as const;

// Read Default Currency from Config page and use as a fallback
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
  return new Intl.NumberFormat(undefined, { style: "currency", currency: code, maximumFractionDigits: 2 }).format(
    Number(n || 0)
  );
};

export default function Products() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<(typeof CATEGORIES)[number]>("All Products");
  const [rows, setRows] = useState<any[]>([]);

  // Load product catalog from localStorage (same key used by products-pricing), fallback to seeds
  useEffect(() => {
    const initial = loadCollection<any>("products");
    setRows(initial.length ? initial : productsData);
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.toLowerCase();

    const matchesSearch = (p: any) =>
      (p.productName || "").toLowerCase().includes(q) ||
      (p.name || "").toLowerCase().includes(q) || // legacy field name guard
      (p.sku || "").toLowerCase().includes(q) ||
      (p.vendor || "").toLowerCase().includes(q);

    const matchesTab = (p: any) => {
      if (activeTab === "All Products") return true;
      if (activeTab === "Hardware") return (p.category || "").toLowerCase() === "hardware";
      if (activeTab === "Services") return (p.category || "").toLowerCase() === "services";
      // "Software & Cloud" — be flexible: match "Cloud" or "Software" style categories
      if (activeTab === "Software & Cloud") {
        const cat = (p.category || "").toLowerCase();
        return cat.includes("cloud") || cat.includes("software") || cat === "cloud services" || cat === "cloud subscription";
      }
      return true;
    };

    return rows.filter((p) => matchesSearch(p) && matchesTab(p));
  }, [rows, searchTerm, activeTab]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Products &amp; Pricing</h1>
          <p className="text-sm text-muted-foreground">
            Manage your product catalog including software, hardware, and services
          </p>
        </div>
        <Link href="/products-pricing">
          <Button data-testid="button-new-product">
            <Plus className="h-4 w-4 mr-2" />
            New Product
          </Button>
        </Link>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList>
          {CATEGORIES.map((category) => (
            <TabsTrigger
              key={category}
              value={category}
              data-testid={`tab-${category.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {category}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="mt-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
              data-testid="input-search-products"
            />
          </div>
        </div>

        {CATEGORIES.map((category) => (
          <TabsContent key={category} value={category} className="mt-4">
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-medium uppercase text-xs tracking-wide">Vendor</TableHead>
                    <TableHead className="font-medium uppercase text-xs tracking-wide">Name</TableHead>
                    <TableHead className="font-medium uppercase text-xs tracking-wide">SKU</TableHead>
                    <TableHead className="font-medium uppercase text-xs tracking-wide">Category</TableHead>
                    <TableHead className="font-medium uppercase text-xs tracking-wide">Type</TableHead>
                    <TableHead className="font-medium uppercase text-xs tracking-wide">Unit Price</TableHead>
                    <TableHead className="font-medium uppercase text-xs tracking-wide">Cost</TableHead>
                    <TableHead className="font-medium uppercase text-xs tracking-wide">Margin</TableHead>
                    <TableHead className="font-medium uppercase text-xs tracking-wide">Status</TableHead>
                    <TableHead className="w-24"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                        No products found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((p, index) => {
                      const price = Number(p.unitPrice || 0);
                      const cost = Number(p.unitCost || 0);
                      const marginPct = price > 0 ? Math.round(((price - cost) / price) * 100) : 0;

                      return (
                        <TableRow key={p.productId || index} className="hover-elevate">
                          <TableCell className="font-medium" data-testid={`text-vendor-${index}`}>
                            {p.vendor || "—"}
                          </TableCell>
                          <TableCell className="font-medium" data-testid={`text-product-name-${index}`}>
                            {p.productName || p.name || "—"}
                          </TableCell>
                          <TableCell>{p.sku || "—"}</TableCell>
                          <TableCell>{p.category || "—"}</TableCell>
                          <TableCell>{p.type || "—"}</TableCell>
                          <TableCell>{fmtMoney(p.currency, price)}</TableCell>
                          <TableCell>{fmtMoney(p.currency, cost)}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{`${marginPct}%`}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge>{p.status || "—"}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="icon" data-testid={`button-view-${index}`}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" data-testid={`button-edit-${index}`}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" data-testid={`button-delete-${index}`}>
                                <Trash className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
