import { useEffect, useMemo, useRef, useState } from "react";
import {
  ME,
  cannedReplies,
  quickEmojis,
  getConversations,
  getMessages,
  sendMessage as sendToSupabase,
  subscribeToMessages,
} from "@/lib/chat-data";
import { groupMessagesByDate } from "@/lib/chat-utils";
import { supabase } from "@/lib/supabaseClient";
import ConversationSidebar from "@/components/chat/Conversation";
import ChatHeader from "@/components/chat/ChatHeader";
import MessageBubble from "@/components/chat/MessageBubble";
import DateSeparator from "@/components/chat/DataSeparator";
import TypingIndicator from "@/components/chat/TypingIndicator";
import Composer from "@/components/chat/Composer";

// Generate UUID for Supabase
const nextId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export default function Index() {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messagesByConv, setMessagesByConv] = useState({});
  const [unread, setUnread] = useState({});
  const [typingConvId, setTypingConvId] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const scrollRef = useRef(null);
  const timers = useRef([]);

  const activeConversation = conversations?.find((c) => c.id === activeId);
  const activeMessages = messagesByConv[activeId] ?? [];
  const groups = useMemo(
    () => groupMessagesByDate(activeMessages),
    [activeMessages],
  );

  useEffect(() => {
    async function loadConversations() {
      try {
        const data = await getConversations();
        setConversations(data);
        if (data.length > 0 && !activeId) {
          setActiveId(data[0].id);
        }
      } catch (error) {
        console.error("Error loading conversations:", error);
      }
    }
    loadConversations();
  }, []);

  useEffect(() => {
    if (!activeId) return;
    
    async function loadMessages() {
      try {
        const data = await getMessages(activeId);
        setMessagesByConv(prev => ({ ...prev, [activeId]: data }));
      } catch (error) {
        console.error("Error loading messages:", error);
      }
    }
    
    loadMessages();
    
    const channel = subscribeToMessages(activeId, (payload) => {
      if (payload.eventType === 'INSERT') {
        // Add all messages except those from current user (they're already added locally)
        // Note: For simulated replies, we need to receive them since they come from Supabase
        setMessagesByConv(prev => ({
          ...prev,
          [activeId]: [...(prev[activeId] || []), payload.new]
        }));
      }
    });
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [activeMessages.length, activeId, typingConvId]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const summaries = (conversations || []).map((c) => {
    const msgs = messagesByConv[c.id] ?? [];
    const last = msgs[msgs.length - 1];
    return {
      conversation: c,
      preview: last
        ? last.type === "text"
          ? last.text ?? ""
          : last.type === "image"
            ? "📷 Photo"
            : last.type === "file"
              ? `📎 ${last.fileName}`
              : "🎤 Voice message"
        : "",
      time: last?.timestamp ?? Date.now(),
      unread: unread[c.id] ?? 0,
      isTyping: typingConvId === c.id,
    };
  });

  const selectConversation = (id) => {
    setActiveId(id);
    setReplyTo(null);
    setUnread((prev) => ({ ...prev, [id]: 0 }));
    setMobileChatOpen(true);
  };

  const appendMessage = (message) => {
    setMessagesByConv((prev) => ({
      ...prev,
      [message.conversationId]: [...(prev[message.conversationId] ?? []), message],
    }));
  };

  const updateMessageStatus = (
    conversationId,
    messageId,
    status,
  ) => {
    setMessagesByConv((prev) => ({
      ...prev,
      [conversationId]: (prev[conversationId] ?? []).map((m) =>
        m.id === messageId ? { ...m, status } : m,
      ),
    }));
  };

  const simulateReply = async (conversationId, sentMessageId) => {
    // Use a valid UUID for the other user (in production, get from conversation)
    const otherUserId = "00000000-0000-0000-0000-000000000002";

    const t1 = setTimeout(
      () => updateMessageStatus(conversationId, sentMessageId, "delivered"),
      600,
    );
    const t2 = setTimeout(() => setTypingConvId(conversationId), 1400);
    const t3 = setTimeout(
      async () => {
        setTypingConvId(null);
        updateMessageStatus(conversationId, sentMessageId, "read");

        // Send the reply to Supabase instead of just adding locally
        const replyMessage = {
          id: nextId(),
          conversationId,
          senderId: otherUserId,
          type: "text",
          text: cannedReplies[Math.floor(Math.random() * cannedReplies.length)],
          timestamp: Date.now(),
          status: "read",
        };

        try {
          await sendToSupabase(replyMessage);
          // Don't append locally - it will come back via real-time subscription
        } catch (error) {
          console.error("Error sending reply:", error);
          // Fallback: add locally if Supabase fails
          appendMessage(replyMessage);
        }
      },
      1400 + 1600,
    );
    timers.current.push(t1, t2, t3);
  };

  const sendMessage = async (partial) => {
    const message = {
      id: nextId(),
      conversationId: activeId,
      senderId: ME.id,
      status: "sent",
      timestamp: Date.now(),
      ...(replyTo ? { replyTo } : {}),
      ...partial,
    };
    try {
      await sendToSupabase(message);
      // Don't append locally - it will come back via real-time subscription
      setReplyTo(null);
      simulateReply(activeId, message.id);
    } catch (error) {
      console.error("Error sending message:", error);
      // Fallback: add locally if Supabase fails
      appendMessage(message);
    }
  };

  const handleToggleReaction = (messageId, emoji) => {
    setMessagesByConv((prev) => ({
      ...prev,
      [activeId]: (prev[activeId] ?? []).map((m) => {
        if (m.id == messageId) return m;
        const reactions = m.reactions ?? [];
        const existing = reactions.find((r) => r.emoji === emoji);
        if (existing) {
          const updated = existing.reacted
            ? { ...existing, reacted: false, count: existing.count - 1 }
            : { ...existing, reacted: true, count: existing.count + 1 };
          return {
            ...m,
            reactions: reactions
              .map((r) => (r.emoji === emoji ? updated : r))
              .filter((r) => r.count > 0),
          };
        }
        return {
          ...m,
          reactions: [...reactions, { emoji, count: 1, reacted: true }],
        };
      }),
    }));
  };

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-chat-bg">
      <ConversationSidebar
        summaries={summaries}
        activeId={activeId}
        onSelect={selectConversation}
        className={mobileChatOpen ? "hidden md:flex md:w-[380px]" : "flex md:w-[380px]"}
      />

      <div
        className={
          (mobileChatOpen ? "flex" : "hidden md:flex") +
          " min-w-0 flex-1 flex-col"
        }
      >
        <ChatHeader
          conversation={activeConversation}
          isTyping={typingConvId === activeId}
          onBack={() => setMobileChatOpen(false)}
        />

        <div
          ref={scrollRef}
          className="flex-1 space-y-3 overflow-y-auto scrollbar-thin bg-chat-bg px-4 py-5 sm:px-8"
        >
          {groups.map((group) => (
            <div key={group.label}>
              <DateSeparator label={group.label} />
              <div className="space-y-3">
                {group.messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isMe={message.senderId === ME.id}
                    onToggleReaction={handleToggleReaction}
                  />
                ))}
              </div>
            </div>
          ))}

          {typingConvId === activeId && <TypingIndicator />}
        </div>

        <Composer
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
          onSendText={(text) => sendMessage({ type: "text", text })}
          onSendImage={(imageUrl) => sendMessage({ type: "image", imageUrl })}
          onSendFile={(fileName, fileSize) =>
            sendMessage({ type: "file", fileName, fileSize })
          }
          onSendVoice={(duration) => sendMessage({ type: "voice", duration })}
        />
      </div>
    </div>
  );
}
