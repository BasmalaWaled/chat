import { useEffect, useRef, useState } from "react";
import { Check, CheckCheck, File, Pause, Play, Reply, SmilePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Message } from "@/lib/chat-data";
import { formatDuration, formatTime } from "@/lib/chat-utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { quickEmojis } from "@/lib/chat-data";



function ReadReceipt({ status }) {
  if (status === "sent") return <Check className="h-3.5 w-3.5" />;
  if (status === "delivered")
    return <CheckCheck className="h-3.5 w-3.5 opacity-80" />;
  return <CheckCheck className="h-3.5 w-3.5 text-sky-300" />;
}

function VoiceBubble({ message, isMe }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const timer = useRef();
  const duration = message.duration ?? 20;

  useEffect(() => {
    if (!playing) return;
    const step = 100 / (duration * 10);
    timer.current = setInterval(() => {
      setProgress((p) => {
        if (p + step >= 100) {
          clearInterval(timer.current);
          setPlaying(false);
          return 0;
        }
        return p + step;
      });
    }, 100);
    return () => clearInterval(timer.current);
  }, [playing, duration]);

  const bars = useRef(
    Array.from({ length }, () => 30 + Math.round(Math.random() * 70)),
  ).current;

  return (
    <div className="flex items-center gap-3 min-w-[220px]">
      <button
        onClick={() => setPlaying((p) => !p)}
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform active:scale-90",
          isMe ? "bg-white/20" : "bg-primary text-primary-foreground",
        )}
      >
        {playing ? (
          <Pause className="h-4 w-4 fill-current" />
        ) : (
          <Play className="h-4 w-4 translate-x-0.5 fill-current" />
        )}
      </button>
      <div className="flex h-8 flex-1 items-center gap-[2px] overflow-hidden">
        {bars.map((h, i) => {
          const active = (i / bars.length) * 100 < progress;
          return (
            <span
              key={i}
              className={cn(
                "w-[3px] shrink-0 rounded-full transition-colors",
                isMe ? (active ? "bg-white" : "bg-white/40") : (active ? "bg-primary" : "bg-primary/25"),
              )}
              style={{ height: `${h}%` }}
            />
          );
        })}
      </div>
      <span
        className={cn(
          "text-xs tabular-nums",
          isMe ? "text-white/80" : "text-muted-foreground",
        )}
      >
        {formatDuration(duration)}
      </span>
    </div>
  );
}

export default function MessageBubble({
  message,
  isMe,
  onToggleReaction,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div
      className={cn(
        "group flex w-full animate-fade-in-up",
        isMe ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          "relative flex max-w-[78%] flex-col gap-1 sm:max-w-[65%]",
          isMe ? "items-end" : "items-start",
        )}
      >
        <div
          className={cn(
            "relative rounded-2xl px-4 py-2.5 shadow-soft transition-transform animate-bubble-in",
            isMe ? "rounded-br-md bg-bubble-out text-bubble-out-foreground" : "rounded-bl-md bg-bubble-in text-bubble-in-foreground",
            message.type === "image" && "p-1.5",
          )}
        >
          {message.replyTo && (
            <div
              className={cn(
                "mb-1.5 rounded-lg border-l-2 px-2.5 py-1.5 text-xs",
                isMe ? "border-white/50 bg-white/10 text-white/90" : "border-primary/50 bg-primary/5 text-foreground/80",
              )}
            >
              <p className="font-medium">{message.replyTo.senderName}</p>
              <p className="truncate opacity-80">{message.replyTo.preview}</p>
            </div>
          )}

          {message.type === "text" && (
            <p className="text-[15px] leading-relaxed">{message.text}</p>
          )}

          {message.type === "image" && (
            <img
              src={message.imageUrl}
              alt="Shared image"
              className="max-h-72 w-full rounded-xl object-cover sm:max-w-xs"
              loading="lazy"
            />
          )}

          {message.type === "file" && (
            <div className="flex min-w-[220px] items-center gap-3">
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  isMe ? "bg-white/20" : "bg-primary/10 text-primary",
                )}
              >
                <File className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {message.fileName}
                </p>
                <p
                  className={cn(
                    "text-xs",
                    isMe ? "text-white/70" : "text-muted-foreground",
                  )}
                >
                  {message.fileSize}
                </p>
              </div>
            </div>
          )}

          {message.type === "voice" && (
            <VoiceBubble message={message} isMe={isMe} />
          )}

          <div
            className={cn(
              "mt-1 flex items-center justify-end gap-1 text-[11px]",
              isMe ? "text-white/75" : "text-muted-foreground",
              message.type === "image" && "px-1.5 pb-0.5",
            )}
          >
            <span>{formatTime(message.timestamp)}</span>
            {isMe && <ReadReceipt status={message.status} />}
          </div>

          <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
            <PopoverTrigger asChild>
              <button
                className={cn(
                  "absolute -top-3 hidden h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground opacity-0 shadow-soft transition-opacity group-hover:flex group-hover:opacity-100",
                  isMe ? "-left-3" : "-right-3",
                )}
                aria-label="React to message"
              >
                <SmilePlus className="h-3.5 w-3.5" />
              </button>
            </PopoverTrigger>
            <PopoverContent
              className="flex w-auto gap-1 rounded-full p-1.5"
              side="top"
            >
              {quickEmojis.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    onToggleReaction(message.id, emoji);
                    setPickerOpen(false);
                  }}
                  className="rounded-full p-1.5 text-lg transition-transform hover:scale-125 hover:bg-accent"
                >
                  {emoji}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>

        {message.reactions && message.reactions.length > 0 && (
          <div
            className={cn(
              "flex flex-wrap gap-1",
              isMe ? "justify-end" : "justify-start",
            )}
          >
            {message.reactions.map((r) => (
              <button
                key={r.emoji}
                onClick={() => onToggleReaction(message.id, r.emoji)}
                className={cn(
                  "flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs shadow-soft transition-colors",
                  r.reacted ? "border-primary/40 bg-primary/10 text-primary" : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                <span>{r.emoji}</span>
                <span className="tabular-nums">{r.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}