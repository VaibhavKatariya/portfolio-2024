"use client";

import { createContext, ReactNode, useContext, useSyncExternalStore } from "react";

const STORAGE_KEY = "chatbotVisibility";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  const storedPreference = localStorage.getItem(STORAGE_KEY);
  return storedPreference !== null ? storedPreference === "true" : true;
}

function getServerSnapshot() {
  return true;
}

const ChatContext = createContext({
  isVisible: true,
  toggleChatbot: () => {},
});

export const useChatbot = () => useContext(ChatContext);

interface Props {
  children: ReactNode;
}

export function ChatProvider({ children }: Props) {
  const isVisible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleChatbot = () => {
    const newState = !getSnapshot();
    localStorage.setItem(STORAGE_KEY, newState.toString());
    listeners.forEach((listener) => listener());
  };

  return (
    <ChatContext.Provider value={{ isVisible, toggleChatbot }}>
      {children}
    </ChatContext.Provider>
  );
}
