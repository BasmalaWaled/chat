import { supabase } from "./supabaseClient";

// Fetch all conversations
export async function getConversations() {
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  // Convert snake_case to camelCase
  return data.map(conv => ({
    ...conv,
    createdAt: conv.created_at,
    updatedAt: conv.updated_at,
  }));
}

// Fetch messages for a specific conversation
export async function getMessages(conversationId) {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("timestamp", { ascending: true });

  if (error) throw error;

  // Convert snake_case to camelCase
  return data.map(msg => ({
    ...msg,
    conversationId: msg.conversation_id,
    senderId: msg.sender_id,
    replyTo: msg.reply_to,
  }));
}

// Send a new message
export async function sendMessage(message) {
  console.log("Original message:", message);

  // Convert camelCase to snake_case for Supabase
  // Only include fields that exist in the database
  const messageForDb = {
    conversation_id: message.conversationId,
    sender_id: message.senderId,
    type: message.type,
    text: message.text,
  };

  // Convert timestamp to ISO string for Supabase
  if (message.timestamp) {
    messageForDb.timestamp = new Date(message.timestamp).toISOString();
  }

  // Only add reply_to if it exists
  if (message.replyTo) {
    messageForDb.reply_to = message.replyTo;
  }

  // Remove any fields that might not exist in DB
  delete messageForDb.status;
  delete messageForDb.conversationId;
  delete messageForDb.senderId;
  delete messageForDb.replyTo;

  console.log("Message for DB:", messageForDb);

  const { data, error } = await supabase
    .from("messages")
    .insert([messageForDb])
    .select()
    .single();

  if (error) {
    console.error("Supabase error:", error);
    throw error;
  }
  return data;
}

// Subscribe to real-time message updates
export function subscribeToMessages(conversationId, callback) {
  const channel = supabase
    .channel(`messages:${conversationId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "messages",
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        // Convert snake_case to camelCase in the payload
        const convertedPayload = {
          ...payload,
          new: payload.new ? {
            ...payload.new,
            conversationId: payload.new.conversation_id,
            senderId: payload.new.sender_id,
            replyTo: payload.new.reply_to,
          } : null,
          old: payload.old ? {
            ...payload.old,
            conversationId: payload.old.conversation_id,
            senderId: payload.old.sender_id,
            replyTo: payload.old.reply_to,
          } : null,
        };
        callback(convertedPayload);
      }
    )
    .subscribe();

  return channel;
}

// Current user (for demo - in production, use Supabase Auth)
export const ME = {
  id: "00000000-0000-0000-0000-000000000001", // Valid UUID
  name: "You",
  avatar: "https://i.pravatar.cc/150?img=68",
};

// Quick emojis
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

