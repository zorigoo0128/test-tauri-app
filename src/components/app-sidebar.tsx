// Layout follows the shadcn/ui "sidebar-08" block: an inset sidebar with
// secondary navigation.
import { useState } from "react";
import { toast } from "sonner";
import {
  BadgeCheckIcon,
  BellIcon,
  BookOpenIcon,
  BotIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  CommandIcon,
  FolderIcon,
  FrameIcon,
  LayoutDashboardIcon,
  LifeBuoyIcon,
  ListTodoIcon,
  LogOutIcon,
  MapIcon,
  MoreHorizontalIcon,
  PieChartIcon,
  SendIcon,
  Settings2Icon,
  ShapesIcon,
  ShareIcon,
  Trash2Icon,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";

export const PAGES = [
  { id: "overview", label: "Overview", icon: LayoutDashboardIcon },
  { id: "tasks", label: "Tasks", icon: ListTodoIcon },
  { id: "assistant", label: "Assistant", icon: BotIcon },
  { id: "settings", label: "Settings", icon: Settings2Icon },
  { id: "components", label: "Components", icon: ShapesIcon },
] as const;

export type PageId = (typeof PAGES)[number]["id"];

const DOCS = [
  { label: "shadcn/ui", url: "https://ui.shadcn.com/docs" },
  { label: "Tauri", url: "https://tauri.app" },
];

const PROJECTS = [
  { name: "Desktop app", icon: FrameIcon },
  { name: "Release pipeline", icon: PieChartIcon },
  { name: "Roadmap", icon: MapIcon },
];

type SubItem = { label: string; active?: boolean; run?: () => void; url?: string };

function NavItem({
  label,
  icon: Icon,
  active,
  count,
  onSelect,
  items,
}: {
  label: string;
  icon: React.ComponentType;
  active?: boolean;
  count?: number;
  onSelect?: () => void;
  items?: SubItem[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible asChild open={open} onOpenChange={setOpen}>
      <SidebarMenuItem>
        <SidebarMenuButton
          isActive={active}
          onClick={onSelect ?? (() => setOpen(!open))}
        >
          <Icon />
          <span>{label}</span>
          {count !== undefined && (
            <span className="ms-auto text-xs tabular-nums">{count}</span>
          )}
        </SidebarMenuButton>
        {items && (
          <>
            <CollapsibleTrigger asChild>
              <SidebarMenuAction className="top-2! data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90">
                <ChevronRightIcon className="rtl:rotate-180" />
                <span className="sr-only">Toggle {label}</span>
              </SidebarMenuAction>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {items.map((item) => (
                  <SidebarMenuSubItem key={item.label}>
                    <SidebarMenuSubButton asChild isActive={item.active}>
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noreferrer">
                          <span>{item.label}</span>
                        </a>
                      ) : (
                        <button type="button" onClick={item.run} className="w-full">
                          <span>{item.label}</span>
                        </button>
                      )}
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </>
        )}
      </SidebarMenuItem>
    </Collapsible>
  );
}

export function AppSidebar({
  page,
  taskStatus,
  settingsTab,
  openTasks,
  go,
  showTasks,
  showSettings,
  onSearch,
  side,
}: {
  page: PageId;
  taskStatus: string;
  settingsTab: string;
  openTasks: number;
  go: (page: PageId) => void;
  showTasks: (status: string) => void;
  showSettings: (tab: string) => void;
  onSearch: () => void;
  side: "left" | "right";
}) {
  const { isMobile, setOpenMobile } = useSidebar();
  const [projects, setProjects] = useState(PROJECTS);
  const close = <T,>(fn: (value: T) => void) => (value: T) => {
    fn(value);
    setOpenMobile(false);
  };
  const open = close(go);
  const tasks = close(showTasks);
  const settings = close(showSettings);

  const subItems: Partial<Record<PageId, SubItem[]>> = {
    tasks: [
      ["All", ""],
      ["Todo", "Todo"],
      ["In progress", "In progress"],
      ["Done", "Done"],
    ].map(([label, status]) => ({
      label,
      active: page === "tasks" && taskStatus === status,
      run: () => tasks(status),
    })),
    settings: [
      ["Profile", "profile"],
      ["Preferences", "preferences"],
      ["Security", "security"],
    ].map(([label, tab]) => ({
      label,
      active: page === "settings" && settingsTab === tab,
      run: () => settings(tab),
    })),
  };

  return (
    <Sidebar variant="inset" side={side}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" onClick={() => open("overview")}>
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <CommandIcon className="size-4" />
              </div>
              <div className="grid flex-1 text-start leading-tight">
                <span className="truncate font-medium">Workbench</span>
                <span className="truncate text-xs">Tauri + shadcn/ui</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Platform</SidebarGroupLabel>
          <SidebarMenu>
            {PAGES.map(({ id, label, icon }) => (
              <NavItem
                key={id}
                label={label}
                icon={icon}
                active={page === id}
                count={id === "tasks" ? openTasks : undefined}
                onSelect={() => open(id)}
                items={subItems[id]}
              />
            ))}
            <NavItem
              label="Documentation"
              icon={BookOpenIcon}
              items={DOCS}
            />
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Projects</SidebarGroupLabel>
          <SidebarMenu>
            {projects.map(({ name, icon: Icon }) => (
              <SidebarMenuItem key={name}>
                <SidebarMenuButton onClick={() => tasks("")}>
                  <Icon />
                  <span>{name}</span>
                </SidebarMenuButton>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuAction showOnHover className="top-2!">
                      <MoreHorizontalIcon />
                      <span className="sr-only">More for {name}</span>
                    </SidebarMenuAction>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    className="w-48"
                    side={isMobile ? "bottom" : "right"}
                    align={isMobile ? "end" : "start"}
                  >
                    <DropdownMenuItem onSelect={() => tasks("")}>
                      <FolderIcon />
                      View project
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => toast("Sharing isn't connected in this demo")}
                    >
                      <ShareIcon />
                      Share project
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() =>
                        setProjects((all) => all.filter((p) => p.name !== name))
                      }
                    >
                      <Trash2Icon />
                      Delete project
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            ))}
            <SidebarMenuItem>
              <SidebarMenuButton onClick={onSearch}>
                <MoreHorizontalIcon />
                <span>More</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              {[
                { label: "Support", icon: LifeBuoyIcon },
                { label: "Feedback", icon: SendIcon },
              ].map(({ label, icon: Icon }) => (
                <SidebarMenuItem key={label}>
                  <SidebarMenuButton
                    size="sm"
                    onClick={() => toast(`${label} isn't connected in this demo`)}
                  >
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg">
                  <Avatar>
                    <AvatarFallback>DU</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-start leading-tight">
                    <span className="truncate font-medium">Demo user</span>
                    <span className="truncate text-xs">demo@example.com</span>
                  </div>
                  <ChevronsUpDownIcon className="ms-auto" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="min-w-56"
                side={isMobile ? "bottom" : "right"}
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel>demo@example.com</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onSelect={() => settings("profile")}>
                    <BadgeCheckIcon />
                    Account
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => settings("preferences")}>
                    <BellIcon />
                    Preferences
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => toast("This demo has no accounts")}
                >
                  <LogOutIcon />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
