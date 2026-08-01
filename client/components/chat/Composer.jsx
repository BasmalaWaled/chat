import { useEffect, useRef, useState } from "react";
import {
  FileText,
  Image as ImageIcon,
  Mic,
  Paperclip,
  Send,
  Smile,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ReplyRef, emojiGrid } from "@/lib/chat-data";
import { formatDuration } from "@/lib/chat-utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const SAMPLE_IMAGES = [
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&q=80",
  "https://images.unsplash.com/photo-1522199755839-a2bacb67c546?w=800&q=80",
];



export default function Composer({
  replyTo,
  onCancelReply,
  onSendText,
  onSendImage,
  onSendFile,
  onSendVoice,
}) {
  const [value, setValue] = useState("");
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const textareaRef = useRef(null);
  const timer = useRef();

  useEffect(() => {
    if (!recording) return;
    setElapsed(0);
    timer.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(timer.current);
  }, [recording]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [value]);

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSendText(trimmed);
    setValue("");
  };

  if (recording) {
    return (
      <div className="flex items-center gap-3 border-t border-border bg-card px-4 py-3 sm:px-6">
        <button
          onClick={() => setRecording(false)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-destructive transition-colors hover:bg-destructive/10"
          aria-label="Cancel recording"
        >
          <Trash2 className="h-5 w-5" />
        </button>
        <div className="flex flex-1 items-center gap-2 rounded-full bg-muted px-4 py-2.5">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-destructive" />
          <span className="text-sm font-medium text-foreground">
            Recording voice message…
          </span>
          <span className="ml-auto text-sm tabular-nums text-muted-foreground">
            {formatDuration(elapsed)}
          </span>
        </div>
        <button
          onClick={() => {
            onSendVoice(Math.max(elapsed, 1));
            setRecording(false);
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform active:scale-90"
          aria-label="Send voice message"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="border-t border-border bg-card">
      {replyTo && (
        <div className="flex items-center justify-between gap-3 border-b border-border bg-accent/40 px-4 py-2 sm:px-6">
          <div className="min-w-0 border-l-2 border-primary pl-2.5">
            <p className="text-xs font-semibold text-primary">
              Replying to {replyTo.senderName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {replyTo.preview}
            </p>
          </div>
          <button
            onClick={onCancelReply}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-accent"
            aria-label="Cancel reply"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-end gap-1.5 px-3 py-3 sm:gap-2 sm:px-6">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
              aria-label="Attach file"
            >
              <Paperclip className="h-5 w-5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top">
            <DropdownMenuItem
              onClick={() => onSendFile("Project_Brief.docx", "1.8 MB")}
            >
              <FileText className="mr-2 h-4 w-4" /> Document
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <button
          onClick={() =>
            onSendImage(
              SAMPLE_IMAGES[Math.floor(Math.random() * SAMPLE_IMAGES.length)],
            )
          }
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
          aria-label="Send image"
        >
          <ImageIcon className="h-5 w-5" />
        </button>

        <div className="flex min-h-10 flex-1 items-end gap-1 rounded-3xl bg-muted px-3 py-1.5">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Type a message"
            className="max-h-32 flex-1 resize-none bg-transparent py-1.5 text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground"
          />
          <Popover>
            <PopoverTrigger asChild>
              <button
                className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                aria-label="Add emoji"
              >
                <Smile className="h-5 w-5" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-64" side="top" align="end">
              <div className="grid grid-cols-6 gap-1">
                {emojiGrid.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setValue((v) => v + emoji)}
                    className="rounded-lg p-1.5 text-xl transition-transform hover:scale-125 hover:bg-accent"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {value.trim() ? (
          <button
            onClick={submit}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform active:scale-90"
            aria-label="Send message"
          >
            <Send className="h-[18px] w-[18px]" />
          </button>
        ) : (
          <button
            onClick={() => setRecording(true)}
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary",
            )}
            aria-label="Record voice message"
          >
            <Mic className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
