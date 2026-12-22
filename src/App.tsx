import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  BotIcon,
  ChevronRightIcon,
  LayoutDashboardIcon,
  ListTodoIcon,
  MoonIcon,
  SearchIcon,
  Settings2Icon,
  ShapesIcon,
  SunIcon,
} from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  CommandDialog,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { DirectionProvider } from "@/components/ui/direction";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { AssistantPage } from "@/pages/assistant";
import { ComponentsPage } from "@/pages/components";
import { OverviewPage } from "@/pages/overview";
import { SettingsPage } from "@/pages/settings";
import { initialTasks, TasksPage } from "@/pages/tasks";

const PAGES = [
  { id: "overview", label: "Overview", icon: LayoutDashboardIcon },
  { id: "tasks", label: "Tasks", icon: ListTodoIcon },
  { id: "assistant", label: "Assistant", icon: BotIcon },
  { id: "settings", label: "Settings", icon: Settings2Icon },
  { id: "components", label: "Components", icon: ShapesIcon },
] as const;

export type PageId = (typeof PAGES)[number]["id"];

function AppSidebar({
  page,
  go,
  side,
  openTasks,
}: {
  openTasks: number;
  page: PageId;
  go: (p: PageId) => void;
  side: "left" | "right";
}) {
  const { setOpenMobile } = useSidebar();
  const open = (p: PageId) => {
    go(p);
    setOpenMobile(false);
  };

  return (
    <Sidebar variant="floating" collapsible="icon" side={side}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" onClick={() => open("overview")}>
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground">
                W
              </div>
              <div className="grid leading-tight">
                <span className="font-medium">Workbench</span>
                <span className="text-xs text-muted-foreground">
                  Tauri + shadcn/ui
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {PAGES.map(({ id, label, icon: Icon }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton
                    isActive={page === id}
                    tooltip={label}
                    onClick={() => open(id)}
                  >
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                  {id === "tasks" && <SidebarMenuBadge>{openTasks}</SidebarMenuBadge>}
                </SidebarMenuItem>
              ))}
              <Collapsible className="group/collapsible" asChild>
                <SidebarMenuItem className="group-data-[collapsible=icon]:hidden">
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton>
                      <ChevronRightIcon className="transition-transform group-data-[state=open]/collapsible:rotate-90 rtl:rotate-180" />
                      <span>Resources</span>
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {[
                        ["shadcn/ui docs", "https://ui.shadcn.com/docs"],
                        ["Tauri docs", "https://tauri.app"],
                      ].map(([label, url]) => (
                        <SidebarMenuSubItem key={url}>
                          <SidebarMenuSubButton asChild>
                            <a href={url} target="_blank" rel="noreferrer">
                              {label}
                            </a>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
        <p className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
          Toggle sidebar
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>B</Kbd>
          </KbdGroup>
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

export default function App() {
  const [page, setPage] = useState<PageId>("overview");
  const [tasks, setTasks] = useState(initialTasks);
  const openTasks = tasks.filter((t) => t.status !== "Done").length;
  const [search, setSearch] = useState(false);
  const [rtl, setRtl] = useState(false);
  const { theme, resolvedTheme, setTheme } = useTheme();
  const title = PAGES.find((p) => p.id === page)!.label;
  const dir = rtl ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.dir = dir;
  }, [dir]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearch((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const run = (fn: () => void) => () => {
    setSearch(false);
    fn();
  };

  return (
    <DirectionProvider dir={dir}>
      <SidebarProvider>
        <AppSidebar page={page} go={setPage} side={rtl ? "right" : "left"} openTasks={openTasks} />
        <SidebarInset className="min-w-0">
          <header data-slot="app-header" className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b px-3">
            <SidebarTrigger />
            <Separator orientation="vertical" className="my-4" />
            <Breadcrumb className="hidden sm:block">
              <BreadcrumbList>
                <BreadcrumbItem>Workbench</BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <Menubar className="ms-4 hidden lg:flex">
              <MenubarMenu>
                <MenubarTrigger>File</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem onSelect={() => setPage("tasks")}>
                    Open tasks
                  </MenubarItem>
                  <MenubarSeparator />
                  <MenubarItem onSelect={() => toast.success("Workspace saved")}>
                    Save workspace
                  </MenubarItem>
                </MenubarContent>
              </MenubarMenu>
              <MenubarMenu>
                <MenubarTrigger>View</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem onSelect={() => setSearch(true)}>
                    Command palette <MenubarShortcut>Ctrl K</MenubarShortcut>
                  </MenubarItem>
                  <MenubarCheckboxItem checked={rtl} onCheckedChange={setRtl}>
                    Right-to-left layout
                  </MenubarCheckboxItem>
                  <MenubarSeparator />
                  <MenubarRadioGroup value={theme} onValueChange={setTheme}>
                    <MenubarRadioItem value="light">Light</MenubarRadioItem>
                    <MenubarRadioItem value="dark">Dark</MenubarRadioItem>
                    <MenubarRadioItem value="system">System</MenubarRadioItem>
                  </MenubarRadioGroup>
                </MenubarContent>
              </MenubarMenu>
            </Menubar>
            <Button
              variant="outline"
              className="ms-auto text-muted-foreground"
              onClick={() => setSearch(true)}
            >
              <SearchIcon />
              <span className="hidden sm:inline">Search…</span>
              <Kbd className="hidden sm:inline-flex">Ctrl K</Kbd>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {resolvedTheme === "dark" ? <SunIcon /> : <MoonIcon />}
            </Button>
          </header>

          <main className="mx-auto w-full max-w-6xl p-4 md:p-6">
            {page === "overview" && <OverviewPage go={setPage} openTasks={openTasks} totalTasks={tasks.length} />}
            {page === "tasks" && <TasksPage tasks={tasks} setTasks={setTasks} />}
            {page === "assistant" && <AssistantPage />}
            {page === "settings" && <SettingsPage />}
            {page === "components" && <ComponentsPage />}
          </main>
        </SidebarInset>

        <CommandDialog open={search} onOpenChange={setSearch}>
          <Command>
            <CommandInput placeholder="Type a command or search…" />
            <CommandList className="max-h-96">
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup heading="Go to">
                {PAGES.map(({ id, label, icon: Icon }) => (
                  <CommandItem key={id} onSelect={run(() => setPage(id))}>
                    <Icon />
                    {label}
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="View">
                <CommandItem onSelect={run(() => setRtl((v) => !v))}>
                  Toggle right-to-left
                  <CommandShortcut>RTL</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CommandDialog>
      </SidebarProvider>
    </DirectionProvider>
  );
}
