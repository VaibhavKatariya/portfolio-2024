"use client"

import { useSyncExternalStore } from "react"
import { ThemeProvider, useTheme } from "next-themes"
import { Toaster } from "sonner"
import { ChatProvider } from "@/contexts/ChatContext"
import Chat from "./chat"

const emptySubscribe = () => () => {}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <ChatProvider>
        {children}
        <Chat />
        <ThemedToaster />
      </ChatProvider>
    </ThemeProvider>
  )
}

function ThemedToaster() {
  const { resolvedTheme } = useTheme()
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  if (!mounted || !resolvedTheme) return null

  return (
    <Toaster
      className="mt-12"
      position="top-right"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
    />
  )
}
