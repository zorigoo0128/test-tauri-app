import { useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import Autoplay from "embla-carousel-autoplay";
import {
  ArrowRightIcon,
  BlocksIcon,
  CircleCheckIcon,
  CircleAlertIcon,
  CpuIcon,
  InfoIcon,
  TerminalIcon,
  ZapIcon,
} from "lucide-react";
import type { PageId } from "@/App";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";

const builds = [
  { month: "Jul", passed: 62, failed: 9 },
  { month: "Aug", passed: 75, failed: 12 },
  { month: "Sep", passed: 71, failed: 7 },
  { month: "Oct", passed: 94, failed: 10 },
  { month: "Nov", passed: 108, failed: 6 },
  { month: "Dec", passed: 121, failed: 5 },
];

const chartConfig = {
  passed: { label: "Passed", color: "var(--chart-1)" },
  failed: { label: "Failed", color: "var(--chart-5)" },
} satisfies ChartConfig;

const stats = [
  { label: "Builds this month", value: "126", delta: "+11%", progress: 84 },
  { label: "Success rate", value: "96.0%", delta: "+1.3 pts", progress: 96 },
];

const slides = [
  { title: "Rust backend", text: "Native commands through Tauri invoke.", icon: CpuIcon },
  { title: "Fast frontend", text: "React 19 and Vite with hot reload.", icon: ZapIcon },
  { title: "shadcn/ui", text: "Components you own and can edit.", icon: BlocksIcon },
];

function GreetCard() {
  const [name, setName] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string }>();
  const [loading, setLoading] = useState(false);

  async function greet(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      if (!isTauri()) {
        throw new Error(
          "The Rust backend only runs in the desktop app. Start it with `npm run tauri dev`."
        );
      }
      setResult({ ok: true, text: await invoke<string>("greet", { name }) });
    } catch (err) {
      setResult({
        ok: false,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Greet from Rust</CardTitle>
        <CardDescription>Call a command in src-tauri/src/lib.rs.</CardDescription>
        <CardAction>
          <Badge variant="secondary">IPC</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <form onSubmit={greet}>
          <InputGroup>
            <InputGroupAddon>
              <TerminalIcon />
            </InputGroupAddon>
            <InputGroupInput
              aria-label="Your name"
              placeholder="Enter a name…"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                type="submit"
                variant="default"
                disabled={loading || !name.trim()}
              >
                {loading ? <Spinner /> : "Greet"}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>
        {result && (
          <Alert variant={result.ok ? "default" : "destructive"}>
            {result.ok ? <CircleCheckIcon /> : <CircleAlertIcon />}
            <AlertTitle>{result.ok ? "Response" : "Couldn't call Rust"}</AlertTitle>
            <AlertDescription>{result.text}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

export function OverviewPage({
  go,
  openTasks,
  totalTasks,
}: {
  go: (p: PageId) => void;
  openTasks: number;
  totalTasks: number;
}) {
  const done = totalTasks - openTasks;
  const cards = [
    ...stats,
    {
      label: "Open tasks",
      value: String(openTasks),
      delta: `${done} done`,
      progress: totalTasks ? Math.round((done / totalTasks) * 100) : 0,
    },
  ];
  const [notice, setNotice] = useState(true);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-muted-foreground">
          Build health and quick actions. Chart and figures are sample data.
        </p>
      </div>

      {notice && (
        <Alert>
          <InfoIcon />
          <AlertTitle>Every shadcn/ui component is in this app</AlertTitle>
          <AlertDescription>
            The Components page covers the ones without a natural home elsewhere.
          </AlertDescription>
          <AlertAction>
            <Button size="xs" variant="outline" onClick={() => setNotice(false)}>
              Dismiss
            </Button>
          </AlertAction>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((s) => (
          <Card key={s.label} size="sm">
            <CardHeader>
              <CardDescription>{s.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">{s.value}</CardTitle>
              <CardAction>
                <Badge variant="outline">{s.delta}</Badge>
              </CardAction>
            </CardHeader>
            <CardContent>
              <Progress value={s.progress} aria-label={s.label} />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Builds</CardTitle>
            <CardDescription>July to December</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
              <AreaChart data={builds} margin={{ left: 12, right: 12 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                {(["passed", "failed"] as const).map((key) => (
                  <Area
                    key={key}
                    dataKey={key}
                    type="monotone"
                    stroke={`var(--color-${key})`}
                    fill={`var(--color-${key})`}
                    fillOpacity={0.15}
                  />
                ))}
              </AreaChart>
            </ChartContainer>
          </CardContent>
          <CardFooter>
            <Button variant="link" className="px-0" onClick={() => go("tasks")}>
              Review open tasks
              <ArrowRightIcon className="rtl:rotate-180" />
            </Button>
          </CardFooter>
        </Card>
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
          <GreetCard />
          <Carousel opts={{ loop: true }} plugins={[Autoplay({ delay: 4000 })]} className="mx-10" dir="ltr">
            <CarouselContent>
              {slides.map(({ title, text, icon: Icon }) => (
                <CarouselItem key={title}>
                  <AspectRatio ratio={16 / 9}>
                    <div data-slot="panel" className="flex size-full flex-col items-center justify-center gap-2 rounded-3xl border p-4 text-center">
                      <Icon className="size-6" />
                      <p className="font-medium">{title}</p>
                      <p className="text-sm text-muted-foreground">{text}</p>
                    </div>
                  </AspectRatio>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ItemGroup>
              {[
                ["macOS build passed", "apple-silicon · 12 minutes ago"],
                ["macOS build passed", "intel · 14 minutes ago"],
                ["Dependencies updated", "React 19, Tailwind CSS 4 · today"],
              ].map(([title, text]) => (
                <Item key={text} variant="outline" size="sm">
                  <ItemMedia variant="icon">
                    <CircleCheckIcon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{title}</ItemTitle>
                    <ItemDescription>{text}</ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Getting started</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible defaultValue="run">
              {[
                ["run", "How do I run it?", "npm install, then npm run tauri dev."],
                ["add", "Where do Rust commands go?", "In src-tauri/src/lib.rs, registered with generate_handler!."],
                ["ui", "Can I edit the components?", "Yes. Their source lives in src/components/ui."],
              ].map(([id, q, a]) => (
                <AccordionItem key={id} value={id}>
                  <AccordionTrigger>{q}</AccordionTrigger>
                  <AccordionContent>{a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
