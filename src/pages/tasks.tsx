import { useEffect, useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowUpDownIcon,
  InboxIcon,
  MoreHorizontalIcon,
  PlusIcon,
  RefreshCwIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type Task = {
  id: string;
  title: string;
  status: "Todo" | "In progress" | "Done";
  owner: string;
};

const OWNERS = ["Anu", "Bat", "Saraa", "Temuulen"];
const TITLES = [
  "Add app icons", "Sign the macOS bundle", "Write release notes", "Add Windows build",
  "Set a content security policy", "Persist theme choice", "Add auto update", "Test the greet command",
  "Trim bundle size", "Add tray menu", "Handle deep links", "Store settings on disk",
];
export const initialTasks: Task[] = Array.from({ length: 24 }, (_, i) => ({
  id: `TASK-${101 + i}`,
  title: TITLES[i % TITLES.length] + (i >= 12 ? " (follow-up)" : ""),
  status: (["Todo", "In progress", "Done"] as const)[i % 3],
  owner: OWNERS[(i * 3 + 1) % OWNERS.length],
}));

function Owner({ name }: { name: string }) {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <button type="button" className="flex items-center gap-2">
          <Avatar size="sm">
            <AvatarFallback>{name.slice(0, 2)}</AvatarFallback>
          </Avatar>
          {name}
        </button>
      </HoverCardTrigger>
      <HoverCardContent className="w-56">
        <p className="font-medium">{name}</p>
        <p className="text-muted-foreground">Member of the desktop team.</p>
      </HoverCardContent>
    </HoverCard>
  );
}

export function TasksPage({
  tasks,
  setTasks,
  status,
  setStatus,
}: {
  status: string;
  setStatus: (status: string) => void;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filter, setFilter] = useState("");
  const [selection, setSelection] = useState({});
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 8 });
  const [active, setActive] = useState<Task>();
  const [doomed, setDoomed] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(t);
  }, [loading]);

  // The sidebar can change the filter too, so start from a clean page.
  useEffect(() => {
    setSelection({});
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  }, [status]);

  const data = useMemo(
    () => tasks.filter((t) => !status || t.status === status),
    [tasks, status]
  );

  const actions = (task: Task) => [
    { label: "View details", run: () => setActive(task) },
    {
      label: "Mark as done",
      run: () => {
        setTasks((all) => all.map((t) => (t.id === task.id ? { ...t, status: "Done" as const } : t)));
        toast.success(`${task.id} marked as done`);
      },
    },
  ];

  const columns: ColumnDef<Task>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          aria-label="Select all on this page"
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label={`Select ${row.original.id}`}
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
        />
      ),
    },
    { accessorKey: "id", header: "ID" },
    {
      accessorKey: "title",
      header: ({ column }) => (
        <Button variant="ghost" size="sm" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Title
          <ArrowUpDownIcon />
        </Button>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.status === "Done" ? "secondary" : "outline"}>
          {row.original.status}
        </Badge>
      ),
    },
    { accessorKey: "owner", header: "Owner", cell: ({ row }) => <Owner name={row.original.owner} /> },
    {
      id: "actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${row.original.id}`}>
              <MoreHorizontalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{row.original.id}</DropdownMenuLabel>
              {actions(row.original).map((a) => (
                <DropdownMenuItem key={a.label} onSelect={a.run}>{a.label}</DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setDoomed([row.original.id])}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter: filter, rowSelection: selection, pagination },
    onPaginationChange: setPagination,
    getRowId: (t) => t.id,
    onSortingChange: setSorting,
    onGlobalFilterChange: setFilter,
    onRowSelectionChange: setSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const selected = Object.keys(selection);
  const { pageIndex } = table.getState().pagination;

  function create(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const next = Math.max(100, ...tasks.map((t) => Number(t.id.slice(5)))) + 1;
    setTasks([{ id: `TASK-${next}`, title: title.trim(), status: "Todo", owner: OWNERS[0] }, ...tasks]);
    setTitle("");
    setCreating(false);
    toast.success(`TASK-${next} created`);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="me-auto text-2xl font-semibold tracking-tight">Tasks</h1>
        <ButtonGroup>
          <Button variant="outline" onClick={() => setLoading(true)}>
            <RefreshCwIcon /> Refresh
          </Button>
          <Button variant="outline" disabled={!selected.length} onClick={() => setDoomed(selected)}>
            <Trash2Icon /> Delete {selected.length || ""}
          </Button>
        </ButtonGroup>
        <Dialog open={creating} onOpenChange={setCreating}>
          <DialogTrigger asChild>
            <Button><PlusIcon /> New task</Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={create} className="contents">
              <DialogHeader>
                <DialogTitle>New task</DialogTitle>
                <DialogDescription>It starts in Todo.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-2">
                <Label htmlFor="task-title">Title</Label>
                <Input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={!title.trim()}>Create</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          aria-label="Filter tasks"
          placeholder="Filter tasks…"
          className="max-w-xs"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            table.setPageIndex(0);
          }}
        />
        <NativeSelect
          aria-label="Status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
          }}
        >
          <NativeSelectOption value="">All statuses</NativeSelectOption>
          <NativeSelectOption value="Todo">Todo</NativeSelectOption>
          <NativeSelectOption value="In progress">In progress</NativeSelectOption>
          <NativeSelectOption value="Done">Done</NativeSelectOption>
        </NativeSelect>
      </div>

      {loading ? (
        <div className="flex flex-col gap-2" aria-label="Loading tasks">
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-10 w-full" />)}
        </div>
      ) : table.getRowModel().rows.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><InboxIcon /></EmptyMedia>
            <EmptyTitle>No tasks match</EmptyTitle>
            <EmptyDescription>Change the filter or create a task.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => { setFilter(""); setStatus(""); }}>
              Clear filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div data-slot="panel" className="overflow-hidden rounded-3xl border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((group) => (
                <TableRow key={group.id}>
                  {group.headers.map((h) => (
                    <TableHead key={h.id}>{flexRender(h.column.columnDef.header, h.getContext())}</TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <ContextMenu key={row.id}>
                  <ContextMenuTrigger asChild>
                    <TableRow data-state={row.getIsSelected() ? "selected" : undefined}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                      ))}
                    </TableRow>
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    {actions(row.original).map((a) => (
                      <ContextMenuItem key={a.label} onSelect={a.run}>{a.label}</ContextMenuItem>
                    ))}
                    <ContextMenuSeparator />
                    <ContextMenuItem variant="destructive" onSelect={() => setDoomed([row.original.id])}>
                      Delete
                    </ContextMenuItem>
                  </ContextMenuContent>
                </ContextMenu>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              aria-disabled={!table.getCanPreviousPage()}
              className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
              onClick={(e) => { e.preventDefault(); table.previousPage(); }}
            />
          </PaginationItem>
          {Array.from({ length: table.getPageCount() }, (_, i) => (
            <PaginationItem key={i}>
              <PaginationLink
                href="#"
                isActive={i === pageIndex}
                onClick={(e) => { e.preventDefault(); table.setPageIndex(i); }}
              >
                {i + 1}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              href="#"
              aria-disabled={!table.getCanNextPage()}
              className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
              onClick={(e) => { e.preventDefault(); table.nextPage(); }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>

      <Sheet open={!!active} onOpenChange={(o) => !o && setActive(undefined)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{active?.title}</SheetTitle>
            <SheetDescription>{active?.id} · {active?.status} · {active?.owner}</SheetDescription>
          </SheetHeader>
          <ScrollArea className="min-h-0 flex-1 px-4">
            {Array.from({ length: 20 }, (_, i) => (
              <p key={i} className="border-b py-3 text-sm text-muted-foreground">
                Sample history entry {20 - i}
              </p>
            ))}
          </ScrollArea>
        </SheetContent>
      </Sheet>

      <AlertDialog open={doomed.length > 0} onOpenChange={(o) => !o && setDoomed([])}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia><Trash2Icon /></AlertDialogMedia>
            <AlertDialogTitle>Delete {doomed.length === 1 ? doomed[0] : `${doomed.length} tasks`}?</AlertDialogTitle>
            <AlertDialogDescription>This can't be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                setTasks((all) => all.filter((t) => !doomed.includes(t.id)));
                setSelection({});
                toast("Deleted");
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
