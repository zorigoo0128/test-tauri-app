import { useState } from "react";
import { MinusIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useDirection } from "@/components/ui/direction";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

function Demo({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{note}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">{children}</CardContent>
    </Card>
  );
}

export function ComponentsPage() {
  const dir = useDirection();
  const [zoom, setZoom] = useState(100);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">Components</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Demo title="Navigation menu" note="Grouped links with a flyout.">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Documentation</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="w-64">
                    {["components", "blocks", "themes"].map((p) => (
                      <li key={p}>
                        <NavigationMenuLink href={`https://ui.shadcn.com/${p === "components" ? "docs/components" : p}`} target="_blank" className="capitalize">
                          {p}
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </Demo>

        <Demo title="Overlays" note="Drawer, popover and tooltip.">
          <Drawer>
            <DrawerTrigger asChild><Button variant="outline">Open drawer</Button></DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Zoom level</DrawerTitle>
                <DrawerDescription>Swipe down or press Done to close.</DrawerDescription>
              </DrawerHeader>
              <p className="text-center text-4xl font-semibold tabular-nums">{zoom}%</p>
              <DrawerFooter className="mx-auto w-full max-w-xs">
                <DrawerClose asChild><Button>Done</Button></DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
          <Popover>
            <PopoverTrigger asChild><Button variant="outline">Open popover</Button></PopoverTrigger>
            <PopoverContent>
              <PopoverHeader>
                <PopoverTitle>Popover</PopoverTitle>
                <PopoverDescription>Content anchored to its trigger.</PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>
          <Tooltip>
            <TooltipTrigger asChild><Button variant="ghost">Hover me</Button></TooltipTrigger>
            <TooltipContent>A short hint</TooltipContent>
          </Tooltip>
        </Demo>

        <Demo title="Button group and spinner" note="Joined controls and busy states.">
          <ButtonGroup>
            <Button variant="outline" size="icon" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(50, z - 10))}><MinusIcon /></Button>
            <ButtonGroupText className="tabular-nums">{zoom}%</ButtonGroupText>
            <Button variant="outline" size="icon" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(200, z + 10))}><PlusIcon /></Button>
          </ButtonGroup>
          <Button disabled><Spinner /> Building</Button>
          <Button variant="secondary" onClick={() => toast("Sonner toast", { description: "Replaces the old Toast component.", action: { label: "Undo", onClick: () => {} } })}>
            Show toast
          </Button>
        </Demo>

        <Demo title="Avatars and keys" note={`Current reading direction: ${dir.toUpperCase()}.`}>
          <AvatarGroup>
            {["An", "Ba", "Sa"].map((n, i) => (
              <Avatar key={n}>
                <AvatarFallback>{n}</AvatarFallback>
                {i === 2 && <AvatarBadge />}
              </Avatar>
            ))}
            <AvatarGroupCount>+3</AvatarGroupCount>
          </AvatarGroup>
          <KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup>
        </Demo>

        <Demo title="Scroll area" note="Horizontal scrolling with a styled bar.">
          <ScrollArea className="w-full rounded-lg border whitespace-nowrap">
            <div className="flex gap-3 p-3">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="flex h-20 w-28 shrink-0 items-center justify-center rounded-md bg-muted text-sm">
                  v0.{i + 1}.0
                </div>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </Demo>

        <Demo title="Typography" note="shadcn/ui typography is a set of utility classes.">
          <article className="space-y-3">
            <h2 className="border-b pb-2 text-2xl font-semibold tracking-tight">Ship small</h2>
            <p className="leading-7">Release often, with <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">tauri build</code>.</p>
            <blockquote className="border-s-2 ps-4 italic">Small changes are easier to undo.</blockquote>
            <ul className="ms-6 list-disc"><li>Build</li><li>Test</li><li>Publish</li></ul>
          </article>
        </Demo>
      </div>
    </div>
  );
}
