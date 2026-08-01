import { useMemo, useState } from "react";
import { MessageSquarePlus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Conversation } from "@/lib/chat-data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
}

export default function ConversationSidebar({
  summaries,
  activeId,
  onSelect,
  className,
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? summaries.filter((s) =>
          s.conversation.name.toLowerCase().includes(q),
        ) : summaries;
    return [...list].sort((a, b) => {
      const pin = Number(!!b.conversation.pinned) - Number(!!a.conversation.pinned);
      if (pin !== 0) return pin;
      return b.time - a.time;
    });
  }, [summaries, query]);

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col border-border bg-sidebar",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-5">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl brand-gradient shadow-glow">
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white">
              <path d="M12 2C6.48 2 2 6.03 2 11c0 2.61 1.28 4.94 3.31 6.56-.1.99-.5 2.62-1.51 4.44 1.85-.24 3.5-.98 4.86-1.94A11.5 11.5 0 0012 21c5.52 0 10-4.03 10-9s-4.48-10-10-10z" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight">Nova Chat</span>
        </div>
        <button
          className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
          aria-label="New conversation"
        >
          <MessageSquarePlus className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 pb-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations"
            className="rounded-full border-transparent bg-muted pl-9 focus-visible:ring-primary"
          />
        </div>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto scrollbar-thin px-2.5 pb-4">
        {filtered.map(({ conversation, preview, time, unread, isTyping }) => {
          const active = conversation.id === activeId;
          return (
            <button
              key={conversation.id}
              onClick={() => onSelect(conversation.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors",
                active ? "bg-primary/10" : "hover:bg-accent",
              )}
            >
              <div className="relative shrink-0">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={conversation.avatar} alt={conversation.name} />
                  <AvatarFallback>{initials(conversation.name)}</AvatarFallback>
                </Avatar>
                {conversation.online && (
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-sidebar bg-online" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={cn(
                      "truncate text-sm",
                      unread > 0 ? "font-semibold" : "font-medium",
                    )}
                  >
                    {conversation.name}
                  </p>
                  <span
                    className={cn(
                      "shrink-0 text-[11px]",
                      unread > 0 ? "font-semibold text-primary" : "text-muted-foreground",
                    )}
                  >
                    {new Date(time).toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  {isTyping ? (
                    <p className="truncate text-xs font-medium text-primary">
                      typing…
                    </p>
                  ) : (
                    <p
                      className={cn(
                        "truncate text-xs",
                        unread > 0 ? "text-foreground/80" : "text-muted-foreground",
                      )}
                    >
                      {preview}
                    </p>
                  )}
                  {unread > 0 && (
                    <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-unread px-1.5 text-[11px] font-semibold text-white">
                      {unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}

        {filtered.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            No conversations found
          </p>
        )}
      </div>
    </div>
  );
}