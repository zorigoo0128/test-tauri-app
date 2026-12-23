import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { MoonIcon, SearchIcon, SunIcon } from "lucide-react";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { AppSidebar, PAGES, type PageId } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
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
import { Kbd } from "@/components/ui/kbd";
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
import { AssistantPage } from "@/pages/assistant";
import { ComponentsPage } from "@/pages/components";
import { OverviewPage } from "@/pages/overview";
import { SettingsPage } from "@/pages/settings";
import { initialTasks, TasksPage } from "@/pages/tasks";

export type { PageId };

export default function App() {
  const [page, setPage] = useState<PageId>("overview");
  const [tasks, setTasks] = useState(initialTasks);
  const openTasks = tasks.filter((t) => t.status !== "Done").length;
  const [taskStatus, setTaskStatus] = useState("");
  const [settingsTab, setSettingsTab] = useState("profile");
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
      <SidebarProvider className="h-svh overflow-hidden">
        <AppSidebar
          page={page}
          taskStatus={taskStatus}
          settingsTab={settingsTab}
          openTasks={openTasks}
          go={setPage}
          showTasks={(status) => {
            setTaskStatus(status);
            setPage("tasks");
          }}
          showSettings={(tab) => {
            setSettingsTab(tab);
            setPage("settings");
          }}
          onSearch={() => setSearch(true)}
          side={rtl ? "right" : "left"}
        />
        <SidebarInset className="min-h-0 min-w-0 overflow-hidden">
          <header className="flex h-16 shrink-0 items-center gap-2 px-4">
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

          {/* The frame stays put; only this area scrolls. */}
          <div key={page} className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl p-4 pt-0 md:px-6 md:pb-6">
            {page === "overview" && <OverviewPage go={setPage} openTasks={openTasks} totalTasks={tasks.length} />}
            {page === "tasks" && <TasksPage tasks={tasks} setTasks={setTasks} status={taskStatus} setStatus={setTaskStatus} />}
            {page === "assistant" && <AssistantPage />}
            {page === "settings" && <SettingsPage tab={settingsTab} setTab={setSettingsTab} />}
            {page === "components" && <ComponentsPage />}
          </div>
          </div>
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
