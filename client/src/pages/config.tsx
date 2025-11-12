// client/src/pages/config.tsx
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings } from "lucide-react";

export default function Config() {
  const [openConfigure, setOpenConfigure] = useState(false);
  const [roleName, setRoleName] = useState<string | null>(null);

  const handleSaveConfig = () => {
    console.log("Save configuration");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Configuration</h1>
        <p className="text-sm text-muted-foreground">CRM system settings and preferences</p>
      </div>

      <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              <CardTitle>General Settings</CardTitle>
            </div>
            <CardDescription>Basic CRM configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="default-currency">Default Currency</Label>
              <Select defaultValue="usd">
                <SelectTrigger id="default-currency" data-testid="select-default-currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="usd">USD ($)</SelectItem>
                  <SelectItem value="eur">EUR (€)</SelectItem>
                  <SelectItem value="gbp">GBP (£)</SelectItem>
                  <SelectItem value="jpy">JPY (¥)</SelectItem>
                  {/* ✅ Added */}
                  <SelectItem value="php">PHP (₱)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fiscal-year-start">Fiscal Year Start</Label>
              <Select defaultValue="january">
                <SelectTrigger id="fiscal-year-start" data-testid="select-fiscal-year">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="january">January</SelectItem>
                  <SelectItem value="april">April</SelectItem>
                  <SelectItem value="july">July</SelectItem>
                  <SelectItem value="october">October</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date-format">Date Format</Label>
              <Select defaultValue="mdy">
                <SelectTrigger id="date-format" data-testid="select-date-format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                  <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                  <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pipeline Settings</CardTitle>
            <CardDescription>Opportunity and deal configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="commit-window">Pipeline Commit Window (days)</Label>
              <Input id="commit-window" type="number" defaultValue="90" data-testid="input-commit-window" />
              <p className="text-xs text-muted-foreground">Opportunities within this timeframe are considered committed</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="stale-deal">Stale Deal Threshold (days)</Label>
              <Input id="stale-deal" type="number" defaultValue="30" data-testid="input-stale-deal" />
              <p className="text-xs text-muted-foreground">Deals with no activity for this period are flagged as stale</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="auto-close">Auto-close Lost Deals (days)</Label>
              <Input id="auto-close" type="number" defaultValue="60" data-testid="input-auto-close" />
              <p className="text-xs text-muted-foreground">Automatically close deals past their expected close date</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>User Roles & Permissions</CardTitle>
            <CardDescription>Role-based access control</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-md">
              <div>
                <p className="text-sm font-medium">Admin</p>
                <p className="text-xs text-muted-foreground">Full system access</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => { setRoleName("Admin"); setOpenConfigure(true); }}>
                Configure
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-md">
              <div>
                <p className="text-sm font-medium">Manager</p>
                <p className="text-xs text-muted-foreground">Team oversight and reporting</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => { setRoleName("Manager"); setOpenConfigure(true); }}>
                Configure
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-md">
              <div>
                <p className="text-sm font-medium">Sales Rep</p>
                <p className="text-xs text-muted-foreground">Limited to assigned records</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => { setRoleName("Sales Rep"); setOpenConfigure(true); }}>
                Configure
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Email and alert preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Deal Won Alerts</p>
                <p className="text-xs text-muted-foreground">Notify when deals are won</p>
              </div>
              <Button variant="outline" size="sm">Enabled</Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Stale Deal Reminders</p>
                <p className="text-xs text-muted-foreground">Weekly stale deal reports</p>
              </div>
              <Button variant="outline" size="sm">Enabled</Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Lead Assignment</p>
                <p className="text-xs text-muted-foreground">Alert on new lead assignment</p>
              </div>
              <Button variant="outline" size="sm">Enabled</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSaveConfig} data-testid="button-save-config">
          Save Configuration
        </Button>
      </div>

      {/* ---- Dialog lives here, still inside the outer container ---- */}
      <Dialog open={openConfigure} onOpenChange={setOpenConfigure}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              User Roles &amp; Permissions{roleName ? ` — ${roleName}` : ""}
            </DialogTitle>
          </DialogHeader>

          <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); setOpenConfigure(false); }}>
            <div className="grid gap-1">
              <Label htmlFor="role-name">Role name</Label>
              <Input
                id="role-name"
                value={roleName ?? ""}
                onChange={(e) => setRoleName(e.target.value)}
              />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="permissions">Permissions (comma-separated)</Label>
              <Input
                id="permissions"
                placeholder="accounts.read, accounts.write, opportunities.create, ..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpenConfigure(false)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {/* ------------------------------------------------------------ */}
    </div>
  );
}
