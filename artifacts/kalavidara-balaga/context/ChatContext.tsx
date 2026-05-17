import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

interface ChatContextType {
  messages: ChatMessage[];
  isLoading: boolean;
  sendMessage: (text: string) => Promise<void>;
  clearChat: () => void;
}

const ChatContext = createContext<ChatContextType | null>(null);

const CHAT_STORAGE_KEY = "kb_chat_v1";
const BASE_URL = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
  : "";

const SYSTEM_CONTEXT = `You are Kalai, an expert AI assistant for Kalavidara-Balaga — a platform celebrating Indian folk art and artists. You help users:
- Learn about various Indian folk art forms (Yakshagana, Bharatanatyam, Madhubani, Warli, Tanjore, Kathakali, Kuchipudi, Pattachitra, Gond art, etc.)
- Understand techniques, history, and cultural significance of folk arts
- Provide guidance for aspiring folk artists
- Help with booking and finding artists
- Share knowledge about folk music, dance, visual arts, and puppet theatre
Be warm, knowledgeable, and enthusiastic about preserving Indian folk art heritage. Keep responses concise and helpful.`;

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Namaskara! I am Kalai, your folk art guide. Ask me anything about Indian folk arts, artists, techniques, or how to connect with performers. How can I help you today?",
      timestamp: Date.now(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CHAT_STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw);
          if (Array.isArray(saved) && saved.length > 0) {
            setMessages(saved);
          }
        } catch {}
      }
    });
  }, []);

  const persist = useCallback((msgs: ChatMessage[]) => {
    AsyncStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(msgs));
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const userMsg: ChatMessage = {
        id: `u_${Date.now()}`,
        role: "user",
        content: text,
        timestamp: Date.now(),
      };

      const updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      persist(updatedMessages);
      setIsLoading(true);

      try {
        const history = updatedMessages
          .filter((m) => m.id !== "welcome")
          .map((m) => ({ role: m.role, content: m.content }));

        const response = await fetch(`${BASE_URL}/api/ai/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, history: history.slice(-10) }),
        });

        if (!response.ok) throw new Error("API error");

        const data = await response.json() as { reply: string };

        const assistantMsg: ChatMessage = {
          id: `a_${Date.now()}`,
          role: "assistant",
          content: data.reply,
          timestamp: Date.now(),
        };

        const finalMessages = [...updatedMessages, assistantMsg];
        setMessages(finalMessages);
        persist(finalMessages);
      } catch {
        const errorMsg: ChatMessage = {
          id: `e_${Date.now()}`,
          role: "assistant",
          content: "I'm having trouble connecting right now. Please check your connection and try again.",
          timestamp: Date.now(),
        };
        const finalMessages = [...updatedMessages, errorMsg];
        setMessages(finalMessages);
        persist(finalMessages);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, persist]
  );

  const clearChat = useCallback(() => {
    const initial: ChatMessage[] = [
      {
        id: "welcome",
        role: "assistant",
        content: "Namaskara! I am Kalai, your folk art guide. Ask me anything about Indian folk arts, artists, techniques, or how to connect with performers. How can I help you today?",
        timestamp: Date.now(),
      },
    ];
    setMessages(initial);
    persist(initial);
  }, [persist]);

  return (
    <ChatContext.Provider value={{ messages, isLoading, sendMessage, clearChat }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
}
