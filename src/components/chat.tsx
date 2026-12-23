"use client";

import { useState, useSyncExternalStore, useMemo } from "react";
import ChatHeader from "./ChatHeader";
import ChatInput from "./ChatInput";
import ChatMessages from "./ChatMessages";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { useChatbot } from "@/contexts/ChatContext";
import { sendMessageToGemini } from "@/utils/geminiApi";
import { sanitizeMDX } from "@/lib/sanitizeMdx";

const emptySubscribe = () => () => {};

type ChatMessage = { role: string; text: string };

function readStoredHistory(): { messages: ChatMessage[]; error: string | null } {
  const savedHistory = sessionStorage.getItem("chatHistory");
  if (!savedHistory) return { messages: [], error: null };
  try {
    const parsedHistory = JSON.parse(savedHistory);
    return {
      messages: parsedHistory.map((entry: { role: string; parts: { text: string }[] }) => ({
        role: entry.role,
        text: entry.parts[0].text,
      })),
      error: null,
    };
  } catch (err) {
    console.error("Error loading chat history:", err);
    return { messages: [], error: "Failed to load chat history." };
  }
}

export default function Chat() {
  const { isVisible } = useChatbot();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const initialHistory = useMemo(
    () => (isClient ? readStoredHistory() : { messages: [], error: null }),
    [isClient]
  );
  const [messagesOverride, setMessagesOverride] = useState<ChatMessage[] | null>(null);
  const [errorOverride, setErrorOverride] = useState<string | null | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(false); // Loading state

  const messages = messagesOverride ?? initialHistory.messages;
  const error = errorOverride !== undefined ? errorOverride : initialHistory.error;

  const handleSendMessage = async (userInput: string) => {
    if (!userInput.trim()) return;

    setErrorOverride(null);
    setIsLoading(true);

    const newMessages = [...messages, { role: "user", text: userInput }];
    setMessagesOverride(newMessages);

    try {
      const botResponse = await sendMessageToGemini(userInput);

      const safeResponse = sanitizeMDX(botResponse);

      setMessagesOverride([
        ...newMessages,
        { role: "model", text: safeResponse }
      ]);

    } catch (err) {
      console.error("Error sending message:", err);
      setErrorOverride("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const clearChat = () => {
    setMessagesOverride([]);
    setErrorOverride(null);
    setIsLoading(false);
    sessionStorage.removeItem("chatHistory");
  };

  return (
    isVisible && (
      <Accordion type="single" collapsible className="relative z-40">
        <AccordionItem value="item-1" className="fixed bottom-8 right-8 w-80 rounded-md border bg-background">
          <AccordionTrigger className="border-b px-6">
            <ChatHeader />
          </AccordionTrigger>
          <AccordionContent className="flex max-h-96 min-h-80 flex-col justify-between p-0">
            <ChatMessages messages={messages} error={error} isLoading={isLoading} />
            <ChatInput clearChat={clearChat} onSendMessage={handleSendMessage} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    )
  );
}
