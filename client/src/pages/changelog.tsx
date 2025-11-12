import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FileText, Sliders, Calculator, Settings } from "lucide-react";

//todo: remove mock functionality - replace with actual data
const changelogData = [
  {
    id: "CHG-015",
    type: "Custom Field",
    icon: Sliders,
    action: "Added",
    description: "Added 'Customer Tier' field to Accounts module",
    user: "John Smith",
    userInitials: "JS",
    timestamp: "2025-01-03 at 2:45 PM",
    changes: "Field Type: Dropdown | Options: Gold, Silver, Bronze",
  },
  {
    id: "CHG-014",
    type: "Calculation",
    icon: Calculator,
    action: "Modified",
    description: "Updated 'Gross Profit Margin' formula",
    user: "Sarah Johnson",
    userInitials: "SJ",
    timestamp: "2025-01-02 at 11:30 AM",
    changes: "Old: (Price - Cost) / Price\nNew: (Selling Price - Cost) / Selling Price * 100",
  },
  {
    id: "CHG-013",
    type: "Config",
    icon: Settings,
    action: "Modified",
    description: "Changed default currency from EUR to USD",
    user: "Mike Chen",
    userInitials: "MC",
    timestamp: "2025-01-01 at 9:15 AM",
    changes: "Default Currency: EUR → USD",
  },
  {
    id: "CHG-012",
    type: "Custom Field",
    icon: Sliders,
    action: "Added",
    description: "Added 'Warranty (months)' field to Products module",
    user: "Emily Rodriguez",
    userInitials: "ER",
    timestamp: "2024-12-30 at 4:20 PM",
    changes: "Field Type: Number",
  },
  {
    id: "CHG-011",
    type: "Config",
    icon: Settings,
    action: "Modified",
    description: "Updated stale deal threshold",
    user: "John Smith",
    userInitials: "JS",
    timestamp: "2024-12-29 at 3:00 PM",
    changes: "Stale Deal Days: 45 → 30",
  },
];

const getActionColor = (action: string) => {
  const colors: Record<string, string> = {
    "Added": "bg-green-500",
    "Modified": "bg-blue-500",
    "Deleted": "bg-red-500",
  };
  return colors[action] || "bg-gray-500";
};

export default function ChangeLog() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Change Log</h1>
        <p className="text-sm text-muted-foreground">Track all configuration changes and modifications</p>
      </div>

      <div className="space-y-4">
        {changelogData.map((change) => {
          const Icon = change.icon;
          return (
            <Card key={change.id} className="hover-elevate">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline">{change.type}</Badge>
                        <Badge className={`${getActionColor(change.action)} text-white`}>
                          {change.action}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{change.id}</span>
                      </div>
                      <h3 className="font-semibold" data-testid={`text-change-${change.id}`}>
                        {change.description}
                      </h3>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-muted-foreground">{change.timestamp}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="bg-muted p-3 rounded-md">
                  <p className="text-sm font-mono whitespace-pre-line">{change.changes}</p>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs">{change.userInitials}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground">Changed by {change.user}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
