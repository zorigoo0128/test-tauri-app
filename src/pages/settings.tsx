import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { BoldIcon, CalendarIcon, ItalicIcon, UnderlineIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const schema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters."),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens."),
  bio: z.string().max(160, "Keep it under 160 characters."),
});

const TIMEZONES = ["Asia/Ulaanbaatar", "Asia/Tokyo", "Europe/Berlin", "America/New_York", "UTC"];

function ProfileForm() {
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", slug: "workbench", bio: "" },
  });
  const { errors } = form.formState;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((v) => toast.success("Profile saved", { description: v.name }))}
    >
      <FieldGroup>
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Display name</FieldLabel>
          <Input id="name" aria-invalid={!!errors.name} {...form.register("name")} />
          <FieldError errors={[errors.name]} />
        </Field>
        <Field data-invalid={!!errors.slug}>
          <FieldLabel htmlFor="slug">Workspace URL</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>workbench.app/</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput id="slug" aria-invalid={!!errors.slug} {...form.register("slug")} />
          </InputGroup>
          <FieldError errors={[errors.slug]} />
        </Field>
        <Controller
          control={form.control}
          name="bio"
          render={({ field }) => (
            <Field data-invalid={!!errors.bio}>
              <FieldLabel htmlFor="bio">Bio</FieldLabel>
              <Textarea id="bio" aria-invalid={!!errors.bio} {...field} />
              <FieldDescription>{field.value.length}/160</FieldDescription>
              <FieldError errors={[errors.bio]} />
            </Field>
          )}
        />
        <Field orientation="horizontal">
          <Button type="submit">Save profile</Button>
          <Button type="button" variant="outline" onClick={() => form.reset()}>Reset</Button>
        </Field>
      </FieldGroup>
    </form>
  );
}

function Preferences() {
  const [size, setSize] = useState([14]);
  const [date, setDate] = useState<Date>();

  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="lang">Language</FieldLabel>
        <Select defaultValue="en">
          <SelectTrigger id="lang" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="mn">Монгол</SelectItem>
              <SelectItem value="ja">日本語</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel htmlFor="tz">Time zone</FieldLabel>
        <Combobox items={TIMEZONES} defaultValue="Asia/Ulaanbaatar">
          <ComboboxInput id="tz" placeholder="Search time zones…" />
          <ComboboxContent>
            <ComboboxEmpty>No time zone found.</ComboboxEmpty>
            <ComboboxList>
              {(zone: string) => <ComboboxItem key={zone} value={zone}>{zone}</ComboboxItem>}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field>
        <FieldLabel htmlFor="date">Next release date</FieldLabel>
        <Popover>
          <PopoverTrigger asChild>
            <Button id="date" variant="outline" className="justify-start font-normal">
              <CalendarIcon />
              {date ? format(date, "PPP") : "Pick a date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={date} onSelect={setDate} />
          </PopoverContent>
        </Popover>
      </Field>
      <FieldSeparator />
      <FieldSet>
        <FieldLegend variant="label">Release channel</FieldLegend>
        <RadioGroup defaultValue="stable">
          {["stable", "beta", "nightly"].map((v) => (
            <Field key={v} orientation="horizontal">
              <RadioGroupItem id={v} value={v} />
              <FieldLabel htmlFor={v} className="font-normal capitalize">{v}</FieldLabel>
            </Field>
          ))}
        </RadioGroup>
      </FieldSet>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="updates">Automatic updates</FieldLabel>
          <FieldDescription>Install new versions on restart.</FieldDescription>
        </FieldContent>
        <Switch id="updates" defaultChecked />
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="telemetry" />
        <FieldLabel htmlFor="telemetry" className="font-normal">Share crash reports</FieldLabel>
      </Field>
      <Field>
        <FieldLabel>Editor font size: {size[0]}px</FieldLabel>
        <Slider aria-label="Editor font size" value={size} onValueChange={setSize} min={11} max={22} />
      </Field>
      <Field>
        <FieldLabel>Text style</FieldLabel>
        <div className="flex flex-wrap gap-2">
          <ToggleGroup type="multiple" variant="outline">
            <ToggleGroupItem value="b" aria-label="Bold"><BoldIcon /></ToggleGroupItem>
            <ToggleGroupItem value="i" aria-label="Italic"><ItalicIcon /></ToggleGroupItem>
          </ToggleGroup>
          <Toggle variant="outline" aria-label="Underline"><UnderlineIcon /></Toggle>
        </div>
        <p style={{ fontSize: size[0] }} className="rounded-lg bg-muted p-3">The quick brown fox.</p>
      </Field>
    </FieldGroup>
  );
}

function Security() {
  const [code, setCode] = useState("");
  return (
    <Field>
      <FieldLabel htmlFor="otp">Verification code</FieldLabel>
      <InputOTP
        id="otp"
        maxLength={6}
        value={code}
        onChange={setCode}
        onComplete={() => toast.success("Code entered (demo only)")}
      >
        <InputOTPGroup>
          {[0, 1, 2].map((i) => <InputOTPSlot key={i} index={i} />)}
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          {[3, 4, 5].map((i) => <InputOTPSlot key={i} index={i} />)}
        </InputOTPGroup>
      </InputOTP>
      <FieldDescription>Any 6 digits work.</FieldDescription>
    </Field>
  );
}

const TABS = [
  ["profile", "Profile", "How you appear in the workspace.", ProfileForm],
  ["preferences", "Preferences", "Language, releases and editor.", Preferences],
  ["security", "Security", "Two-step verification.", Security],
] as const;

export function SettingsPage({
  tab,
  setTab,
}: {
  tab: string;
  setTab: (tab: string) => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          {TABS.map(([id, label]) => <TabsTrigger key={id} value={id}>{label}</TabsTrigger>)}
        </TabsList>
        {TABS.map(([id, label, description, Panel]) => (
          <TabsContent key={id} value={id} forceMount className="data-[state=inactive]:hidden">
            <Card>
              <CardHeader>
                <CardTitle>{label}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <CardContent><Panel /></CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
