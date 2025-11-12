import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Calculator } from "lucide-react";
import { Label } from "@/components/ui/label";

//todo: remove mock functionality - replace with actual data
const calculationsData = [
  {
    name: "Gross Profit Margin",
    formula: "(Selling Price - Cost) / Selling Price * 100",
    appliesTo: "Products",
    status: "Active",
  },
  {
    name: "Weighted Forecast",
    formula: "Opportunity Value * Probability / 100",
    appliesTo: "Opportunities",
    status: "Active",
  },
  {
    name: "Commission Amount",
    formula: "Total Sales * Commission Rate / 100",
    appliesTo: "Sales Reps",
    status: "Active",
  },
  {
    name: "Deal Velocity",
    formula: "Days from Created to Current Stage",
    appliesTo: "Opportunities",
    status: "Active",
  },
];

export default function Calculations() {
  const handleAddCalculation = () => {
    console.log("Add new calculation");
  };

  const handleEditCalculation = (calc: any) => {
    console.log("Edit calculation:", calc);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Calculations</h1>
          <p className="text-sm text-muted-foreground">Configure custom calculations and formulas for metrics</p>
        </div>
        <Button onClick={handleAddCalculation} data-testid="button-add-calculation">
          <Plus className="h-4 w-4 mr-2" />
          New Calculation
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {calculationsData.map((calc, index) => (
          <Card key={index} className="hover-elevate">
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                    <Calculator className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg" data-testid={`text-calc-${index}`}>{calc.name}</CardTitle>
                    <CardDescription className="mt-1">Applies to: {calc.appliesTo}</CardDescription>
                  </div>
                </div>
                <Badge>{calc.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Formula</Label>
                <p className="text-sm font-mono bg-muted p-2 rounded-md mt-1">{calc.formula}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => handleEditCalculation(calc)} className="w-full">
                Edit Formula
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Formula Helper</CardTitle>
          <CardDescription>Available fields and operators for building formulas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            <div>
              <h4 className="text-sm font-semibold mb-2">Operators</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p><code className="bg-muted px-1 rounded">+</code> Addition</p>
                <p><code className="bg-muted px-1 rounded">-</code> Subtraction</p>
                <p><code className="bg-muted px-1 rounded">*</code> Multiplication</p>
                <p><code className="bg-muted px-1 rounded">/</code> Division</p>
                <p><code className="bg-muted px-1 rounded">( )</code> Grouping</p>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-2">Common Fields</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p><code className="bg-muted px-1 rounded">Value</code> Opportunity value</p>
                <p><code className="bg-muted px-1 rounded">Cost</code> Product cost</p>
                <p><code className="bg-muted px-1 rounded">Price</code> Selling price</p>
                <p><code className="bg-muted px-1 rounded">Probability</code> Win probability</p>
                <p><code className="bg-muted px-1 rounded">Days</code> Time duration</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
