import {
  ArrowLeft,
  MoreVertical,
  Phone,
  Search,
  Video,
} from "lucide-react";
import { Conversation } from "@/lib/chat-data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
}

export default function ChatHeader({
  conversation,
  isTyping,
  onBack,
}) {
  if (!conversation) {
  return <div>Loading...</div>;
}
  const status = isTyping
    ? "Typing…"
    : conversation.isGroup
      ? `${conversation.members} members`
      : conversation.online
        ? "Online"
        : `Last seen ${conversation.lastSeen}`;

  return (
    <div className="flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onBack}
          className="-ml-1 flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-accent md:hidden"
          aria-label="Back to conversations"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="relative shrink-0">
          <Avatar className="h-11 w-11">
            <AvatarImage src={conversation.avatar} alt={conversation.name} />
            <AvatarFallback>{initials(conversation.name)}</AvatarFallback>
          </Avatar>
          {conversation.online && !conversation.isGroup && (
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card bg-online" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold">
            {conversation.name}
          </p>
          <p
            className={
              isTyping
                ? "text-xs font-medium text-primary"
                : "text-xs text-muted-foreground"
            }
          >
            {status}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <button
          className="hidden h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary sm:flex"
          aria-label="Search in conversation"
        >
          <Search className="h-[18px] w-[18px]" />
        </button>
        <button
          className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
          aria-label="Voice call"
        >
          <Phone className="h-[18px] w-[18px]" />
        </button>
        <button
          className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
          aria-label="Video call"
        >
          <Video className="h-[18px] w-[18px]" />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
              aria-label="More options"
            >
              <MoreVertical className="h-[18px] w-[18px]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>View profile</DropdownMenuItem>
            <DropdownMenuItem>Mute notifications</DropdownMenuItem>
            <DropdownMenuItem>Clear chat</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive">
              Block contact
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
