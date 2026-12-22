import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowRight, Moon, Sun, Sparkles } from "lucide-react";

function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(false);

  async function greet() {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const message = await invoke<string>("greet", { name });
      setGreetMsg(message);
    } catch (err) {
      setGreetMsg(`Error: ${String(err)}`);
    } finally {
      setLoading(false);
    }
  }

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  }

  return (
    <main className="min-h-screen bg-background text-foreground transition-colors">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-16">
        <div className="mb-8 flex w-full items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Tauri v2 + React + shadcn/ui</span>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>

        <div className="mb-10 text-center">
          <h1 className="mb-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Rust + Tauri + React
          </h1>
          <p className="mx-auto max-w-xl text-muted-foreground">
            A minimal desktop app starter wired up with a Rust backend, a React
            frontend, Tailwind CSS, and shadcn/ui components.
          </p>
        </div>

        <Card className="w-full max-w-xl">
          <CardHeader>
            <CardTitle>Greet from Rust</CardTitle>
            <CardDescription>
              Type a name and call a Tauri command implemented in Rust.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="flex flex-col gap-3 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                void greet();
              }}
            >
              <Input
                id="greet-input"
                value={name}
                onChange={(e) => setName(e.currentTarget.value)}
                placeholder="Enter a name..."
                className="flex-1"
              />
              <Button type="submit" disabled={loading || !name.trim()}>
                {loading ? "Calling..." : "Greet"}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            <div className="mt-6 min-h-[72px] rounded-lg border bg-muted/40 px-4 py-3">
              {greetMsg ? (
                <p className="text-sm font-medium">{greetMsg}</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  The response from the Rust command will appear here.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="mt-10 grid w-full max-w-xl gap-3 text-sm text-muted-foreground sm:grid-cols-3">
          <div className="rounded-lg border p-4">
            <p className="mb-1 font-medium text-foreground">Rust backend</p>
            <p>Native commands via Tauri invoke.</p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="mb-1 font-medium text-foreground">React UI</p>
            <p>Fast Vite dev server with HMR.</p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="mb-1 font-medium text-foreground">shadcn/ui</p>
            <p>Composable Tailwind components.</p>
          </div>
        </div>

        <p className="mt-10 text-xs text-muted-foreground">
          Edit <code className="rounded bg-muted px-1 py-0.5">src/App.tsx</code>{" "}
          and{" "}
          <code className="rounded bg-muted px-1 py-0.5">
            src-tauri/src/lib.rs
          </code>{" "}
          to get started.
        </p>
      </div>
    </main>
  );
}

export default App;
