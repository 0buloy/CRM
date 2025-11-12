import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Building2,
  Users,
  UserPlus,
  Target,
  MessageSquare,
  Package,
  UserCog,
  List,
  Settings,
  FileText,
  Sliders,
  Calculator,
  LogOut,
  Edit,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const mainMenuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Accounts",
    url: "/accounts",
    icon: Building2,
  },
  {
    title: "Contacts",
    url: "/contacts",
    icon: Users,
  },
  {
    title: "Leads",
    url: "/leads",
    icon: UserPlus,
  },
  {
    title: "Opportunities",
    url: "/opportunities",
    icon: Target,
  },
  {
    title: "Interactions",
    url: "/interactions",
    icon: MessageSquare,
  },
];

const dataMenuItems = [
  {
    title: "Products & Pricing",
    url: "/products-pricing",
    icon: Package,
  },
  {
    title: "Sales Reps",
    url: "/sales-reps",
    icon: UserCog,
  },
  {
    title: "Lookup",
    url: "/lookup",
    icon: List,
  },
];

const configMenuItems = [
  {
    title: "Custom Fields",
    url: "/custom-fields",
    icon: Sliders,
  },
  {
    title: "Calculations",
    url: "/calculations",
    icon: Calculator,
  },
  {
    title: "Config",
    url: "/config",
    icon: Settings,
  },
  {
    title: "Change Log",
    url: "/changelog",
    icon: FileText,
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const [isEditBrandingOpen, setIsEditBrandingOpen] = useState(false);
  
  //todo: remove mock functionality - replace with actual user data and branding
  const currentUser = {
    name: "John Smith",
    role: "Admin",
    initials: "JS",
  };

  //todo: remove mock functionality - replace with actual branding data from storage
  const [branding, setBranding] = useState({
    companyName: "IT Solutions CRM",
    edition: "Enterprise Edition",
  });

  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    setBranding({
      companyName: formData.get("companyName") as string,
      edition: formData.get("edition") as string,
    });
    
    setIsEditBrandingOpen(false);
    //todo: save to storage
  };

  const handleLogout = () => {
  try {
    // clear any auth artifacts you might be using
    localStorage.clear();
    sessionStorage.clear();
  } catch (_) {}

  // hard redirect to the login page (works regardless of router state)
  window.location.href = "/login";
};


  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="flex flex-col flex-1">
            <span className="text-sm font-semibold">{branding.companyName}</span>
            <span className="text-xs text-muted-foreground">{branding.edition}</span>
          </div>
          {currentUser.role === "Admin" && (
            <Dialog open={isEditBrandingOpen} onOpenChange={setIsEditBrandingOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7" data-testid="button-edit-branding">
                  <Edit className="h-3 w-3" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Branding</DialogTitle>
                  <DialogDescription>Customize your CRM branding</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSaveBranding} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name</Label>
                    <Input
                      id="companyName"
                      name="companyName"
                      defaultValue={branding.companyName}
                      data-testid="input-company-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edition">Edition</Label>
                    <Input
                      id="edition"
                      name="edition"
                      defaultValue={branding.edition}
                      data-testid="input-edition"
                    />
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsEditBrandingOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" data-testid="button-save-branding">Save</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Data Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {dataMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Configuration</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {configMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">{currentUser.initials}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-medium truncate">{currentUser.name}</span>
              <Badge variant="secondary" className="w-fit text-xs">{currentUser.role}</Badge>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-logout">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
