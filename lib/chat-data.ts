export type MessageStatus = "sent" | "delivered" | "read";

export type MessageType = "text" | "image" | "file" | "voice";

export interface Reaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

export interface ReplyRef {
  senderName: string;
  preview: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  type: MessageType;
  text?: string;
  imageUrl?: string;
  fileName?: string;
  fileSize?: string;
  duration?: number; // seconds, for voice messages
  timestamp: number;
  status: MessageStatus;
  reactions?: Reaction[];
  replyTo?: ReplyRef;
}

export interface Conversation {
  id: string;
  name: string;
  avatar: string;
  isGroup?: boolean;
  members?: number;
  online: boolean;
  lastSeen?: string;
  pinned?: boolean;
}

export const ME = {
  id: "me",
  name: "You",
  avatar: "https://i.pravatar.cc/150?img=68",
};

export const conversations: Conversation[] = [
  {
    id: "c1",
    name: "Sofia Martinez",
    avatar: "https://i.pravatar.cc/150?img=47",
    online: true,
    pinned: true,
  },
  {
    id: "c2",
    name: "Design Crew",
    avatar: "https://i.pravatar.cc/150?img=12",
    isGroup: true,
    members: 6,
    online: true,
    pinned: true,
  },
  {
    id: "c3",
    name: "James Chen",
    avatar: "https://i.pravatar.cc/150?img=13",
    online: false,
    lastSeen: "2h ago",
  },
  {
    id: "c4",
    name: "Amara Okafor",
    avatar: "https://i.pravatar.cc/150?img=32",
    online: true,
  },
  {
    id: "c5",
    name: "Liam Wilson",
    avatar: "https://i.pravatar.cc/150?img=15",
    online: false,
    lastSeen: "yesterday",
  },
  {
    id: "c6",
    name: "Priya Sharma",
    avatar: "https://i.pravatar.cc/150?img=44",
    online: true,
  },
  {
    id: "c7",
    name: "Noah Kim",
    avatar: "https://i.pravatar.cc/150?img=8",
    online: false,
    lastSeen: "3d ago",
  },
];

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

function at(daysAgo: number, hour: number, minute: number) {
  const d = new Date(now - daysAgo * DAY);
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
}

export const initialMessages: Record<string, Message[]> = {
  c1: [
    {
      id: "m1",
      conversationId: "c1",
      senderId: "c1",
      type: "text",
      text: "Hey! Did you get a chance to look at the new mockups?",
      timestamp: at(2, 9, 12),
      status: "read",
    },
    {
      id: "m2",
      conversationId: "c1",
      senderId: "me",
      type: "text",
      text: "Yes! They look absolutely gorgeous 😍 love the new color palette",
      timestamp: at(2, 9, 15),
      status: "read",
    },
    {
      id: "m3",
      conversationId: "c1",
      senderId: "c1",
      type: "image",
      imageUrl:
        "https://images.unsplash.com/photo-1618004912476-29818d81ae2e?w=800&q=80",
      timestamp: at(1, 14, 2),
      status: "read",
      reactions: [{ emoji: "🔥", count: 2, reacted: false }],
    },
    {
      id: "m4",
      conversationId: "c1",
      senderId: "c1",
      type: "text",
      text: "Here's the final home screen concept",
      timestamp: at(1, 14, 3),
      status: "read",
    },
    {
      id: "m5",
      conversationId: "c1",
      senderId: "me",
      type: "text",
      text: "This is exactly what we needed, amazing work",
      timestamp: at(1, 14, 10),
      status: "read",
      replyTo: { senderName: "Sofia Martinez", preview: "Here's the final home screen concept" },
    },
    {
      id: "m6",
      conversationId: "c1",
      senderId: "c1",
      type: "file",
      fileName: "Brand_Guidelines_2024.pdf",
      fileSize: "4.2 MB",
      timestamp: at(0, 8, 30),
      status: "read",
    },
    {
      id: "m7",
      conversationId: "c1",
      senderId: "c1",
      type: "voice",
      duration: 24,
      timestamp: at(0, 8, 32),
      status: "read",
    },
    {
      id: "m8",
      conversationId: "c1",
      senderId: "me",
      type: "text",
      text: "Perfect, listening now 🎧",
      timestamp: at(0, 8, 40),
      status: "read",
    },
    {
      id: "m9",
      conversationId: "c1",
      senderId: "c1",
      type: "text",
      text: "Great! Let me know your thoughts once you're done, no rush 🙂",
      timestamp: at(0, 8, 41),
      status: "delivered",
    },
  ],
  c2: [
    {
      id: "g1",
      conversationId: "c2",
      senderId: "c4",
      type: "text",
      text: "Standup notes are in the doc, please review before EOD",
      timestamp: at(1, 10, 0),
      status: "read",
    },
    {
      id: "g2",
      conversationId: "c2",
      senderId: "me",
      type: "text",
      text: "On it, thanks Amara!",
      timestamp: at(1, 10, 5),
      status: "read",
    },
    {
      id: "g3",
      conversationId: "c2",
      senderId: "c6",
      type: "text",
      text: "Can we push the release to Friday? QA found a couple of edge cases",
      timestamp: at(0, 11, 20),
      status: "delivered",
    },
  ],
  c3: [
    {
      id: "j1",
      conversationId: "c3",
      senderId: "c3",
      type: "text",
      text: "Are we still on for the call tomorrow?",
      timestamp: at(1, 16, 0),
      status: "read",
    },
    {
      id: "j2",
      conversationId: "c3",
      senderId: "me",
      type: "text",
      text: "Yes, 10am works great",
      timestamp: at(1, 16, 4),
      status: "read",
    },
  ],
  c4: [
    {
      id: "a1",
      conversationId: "c4",
      senderId: "c4",
      type: "text",
      text: "Loved your presentation today 👏",
      timestamp: at(0, 13, 0),
      status: "read",
    },
  ],
  c5: [
    {
      id: "l1",
      conversationId: "c5",
      senderId: "c5",
      type: "text",
      text: "Sent over the invoice, let me know if anything looks off",
      timestamp: at(3, 9, 0),
      status: "read",
    },
  ],
  c6: [
    {
      id: "p1",
      conversationId: "c6",
      senderId: "c6",
      type: "text",
      text: "Coffee tomorrow? ☕",
      timestamp: at(0, 7, 45),
      status: "delivered",
    },
  ],
  c7: [
    {
      id: "n1",
      conversationId: "c7",
      senderId: "c7",
      type: "text",
      text: "Thanks for the referral, really appreciate it!",
      timestamp: at(4, 12, 0),
      status: "read",
    },
  ],
};

export const lastMessagePreview: Record<string, string> = {
  c1: "Great! Let me know your thoughts once you're done, no rush 🙂",
  c2: "Can we push the release to Friday? QA found a couple of edge cases",
  c3: "Yes, 10am works great",
  c4: "Loved your presentation today 👏",
  c5: "Sent over the invoice, let me know if anything looks off",
  c6: "Coffee tomorrow? ☕",
  c7: "Thanks for the referral, really appreciate it!",
};

export const unreadCounts: Record<string, number> = {
  c2: 3,
  c6: 1,
};

export const quickEmojis = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

export const emojiGrid = [
  "😀", "😁", "😂", "🤣", "😊", "😍", "😘", "😎", "🤩", "🥳",
  "😅", "🙃", "😉", "🤔", "😴", "🤗", "👍", "👎", "👏", "🙌",
  "🙏", "💪", "❤️", "🔥", "🎉", "✨", "💯", "😢", "😮", "😡",
];

export const cannedReplies = [
  "That sounds great, let's do it! 🙌",
  "Haha true 😂",
  "Got it, thanks for letting me know!",
  "Sure thing, I'll take a look shortly",
  "Sounds good to me 👍",
  "Interesting, tell me more",
  "Perfect, appreciate it!",
  "On my way!",
];
