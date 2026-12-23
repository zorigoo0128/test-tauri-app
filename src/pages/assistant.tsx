import { useEffect, useRef, useState } from "react";
import {
  ArrowUpIcon,
  CheckIcon,
  FileCodeIcon,
  FileTextIcon,
  PaperclipIcon,
  SearchIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bubble, BubbleContent, BubbleReactions } from "@/components/ui/bubble";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
} from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Spinner } from "@/components/ui/spinner";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";
import { useIsMobile } from "@/hooks/use-mobile";

const RUST = `#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust.", name)
}`;

const items = [
  { name: "platform", required: true, choices: [{ value: "macos" }, { value: "windows" }] },
  { name: "channel", required: true, choices: [{ value: "stable" }, { value: "beta" }] },
] as const;

type Chat = { id: number; mine: boolean; text: string; scripted?: boolean };

function ChatPanel() {
  const [chat, setChat] = useState<Chat[]>([
    { id: 1, mine: true, text: "How does the greet button reach Rust?" },
    {
      id: 2,
      mine: false,
      scripted: true,
      text: 'The form calls invoke("greet"), and Tauri routes it to the command shown in the trace.',
    },
  ]);
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState(true);
  const [thinking, setThinking] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function send(e?: React.FormEvent) {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || thinking) return;
    setChat((c) => [...c, { id: c.length + 1, mine: true, text }]);
    setDraft("");
    setThinking(true);
    timer.current = window.setTimeout(() => {
      setChat((c) => [
        ...c,
        { id: c.length + 1, mine: false, text: "This is a demo reply. No model is connected to this app." },
      ]);
      setThinking(false);
    }, 900);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <MessageScrollerProvider>
        <MessageScroller className="min-h-0 flex-1">
          <MessageScrollerViewport>
            <MessageScrollerContent className="p-4">
              <Marker variant="separator">
                <MarkerContent>Sample conversation</MarkerContent>
              </Marker>
              {chat.map((m) => (
                <MessageScrollerItem key={m.id} scrollAnchor={m.mine}>
                  <Message align={m.mine ? "end" : "start"}>
                    {!m.mine && !m.scripted && (
                      <MessageAvatar>
                        <Avatar><AvatarFallback>AI</AvatarFallback></Avatar>
                      </MessageAvatar>
                    )}
                    <MessageContent>
                      <Bubble variant={m.mine ? "default" : "muted"} align={m.mine ? "end" : "start"}>
                        <BubbleContent>{m.text}</BubbleContent>
                        {m.scripted && (
                          <BubbleReactions aria-label="Reactions">👍</BubbleReactions>
                        )}
                      </Bubble>
                      {m.scripted && <MessageFooter>Scripted answer</MessageFooter>}
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
              {thinking && (
                <Marker role="status">
                  <MarkerIcon><Spinner /></MarkerIcon>
                  <MarkerContent>Thinking…</MarkerContent>
                </Marker>
              )}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>

      <form onSubmit={send} className="flex flex-col gap-2 border-t p-3">
        {file && (
          <AttachmentGroup>
            <Attachment size="sm">
              <AttachmentMedia><FileTextIcon /></AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>lib.rs</AttachmentTitle>
                <AttachmentDescription>Rust source</AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <AttachmentAction type="button" aria-label="Remove lib.rs" onClick={() => setFile(false)}>
                  <XIcon />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
          </AttachmentGroup>
        )}
        <InputGroup>
          <InputGroupTextarea
            aria-label="Message"
            placeholder="Ask about this app…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) send(e);
            }}
          />
          <InputGroupAddon align="block-end">
            <InputGroupButton size="icon-xs" aria-label="Attach lib.rs" onClick={() => setFile(true)}>
              <PaperclipIcon />
            </InputGroupButton>
            <InputGroupButton
              type="submit"
              variant="default"
              size="icon-xs"
              className="ms-auto"
              aria-label="Send"
              disabled={!draft.trim() || thinking}
            >
              <ArrowUpIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  );
}

function ContextPanel() {
  const code = useHighlightedCode(RUST, "rust");

  return (
    <div className="flex h-full flex-col gap-6 overflow-auto p-4">
      <Trace>
        <TraceLine>
          <TraceIcon><SparklesIcon /></TraceIcon>
          <TraceTitle>Read the question</TraceTitle>
        </TraceLine>
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon><SearchIcon /></TraceIcon>
              <TraceTitle>Found the command in lib.rs</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm">
              <CodeBlockHeader>
                <CodeBlockTitle><FileCodeIcon />src-tauri/src/lib.rs</CodeBlockTitle>
                <CodeBlockActions><CodeBlockCopyButton value={RUST} /></CodeBlockActions>
              </CodeBlockHeader>
              <CodeBlockContent lineNumbers>
                {code.map((line, i) => <CodeBlockLine key={i}>{line}</CodeBlockLine>)}
              </CodeBlockContent>
            </CodeBlock>
          </TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceLine>
          <TraceIcon><CheckIcon /></TraceIcon>
          <TraceTitle>Wrote the answer</TraceTitle>
        </TraceLine>
      </Trace>

      <div data-slot="panel" className="rounded-3xl border p-4">
        <Questionnaire
          items={items}
          defaultItem="platform"
          shortcuts="letters"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            toast.success("Release plan saved", {
              description: `${data.get("platform")} · ${data.get("channel")}`,
            });
          }}
        >
          <QuestionnaireProgress />
          <QuestionnaireItem name="platform" required>
            <QuestionnaireTitle>Which platform ships first?</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="macos">macOS</QuestionnaireChoice>
              <QuestionnaireChoice value="windows">Windows</QuestionnaireChoice>
            </QuestionnaireChoices>
            <QuestionnaireError />
          </QuestionnaireItem>
          <QuestionnaireItem name="channel" required>
            <QuestionnaireTitle>Which channel?</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="stable">Stable</QuestionnaireChoice>
              <QuestionnaireChoice value="beta">Beta</QuestionnaireChoice>
            </QuestionnaireChoices>
            <QuestionnaireError />
          </QuestionnaireItem>
          <QuestionnaireActions>
            <QuestionnairePrevious />
            <QuestionnaireNext>Next</QuestionnaireNext>
            <QuestionnaireSubmit>Save plan</QuestionnaireSubmit>
          </QuestionnaireActions>
        </Questionnaire>
      </div>
    </div>
  );
}

export function AssistantPage() {
  const mobile = useIsMobile();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">Assistant</h1>
      <ResizablePanelGroup
        orientation={mobile ? "vertical" : "horizontal"}
        data-slot="panel"
        className="h-[calc(100svh-10rem)]! min-h-[36rem] overflow-hidden rounded-3xl border"
      >
        <ResizablePanel defaultSize="55" minSize="30"><ChatPanel /></ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="45" minSize="25"><ContextPanel /></ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
