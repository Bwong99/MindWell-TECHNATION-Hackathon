"use client"

import React from "react"

import { useState, useRef, useEffect } from "react"
import { Send, Plus, Info, Loader2, Bookmark, BookmarkCheck, Copy, Check, BookMarked, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { supabase } from "@/lib/supabase/client"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { PageHeader } from "@/components/shared/page-header"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  saved?: boolean
}

interface SavedInsight {
  id: string
  content: string
  source: string
  created_at: string | null
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [showConsentModal, setShowConsentModal] = useState(false)
  const [dataConsentGiven, setDataConsentGiven] = useState<boolean | null>(null)
  const [savingMessageId, setSavingMessageId] = useState<string | null>(null)
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null)
  const [isMounted, setIsMounted] = useState(false)
  const [showSavedInsightsModal, setShowSavedInsightsModal] = useState(false)
  const [savedInsights, setSavedInsights] = useState<SavedInsight[]>([])
  const [loadingSavedInsights, setLoadingSavedInsights] = useState(false)
  const [deletingInsightId, setDeletingInsightId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Fix hydration mismatch - only render dynamic content after mount
  useEffect(() => {
    setIsMounted(true)
  }, [])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return

    // Show consent modal on first message
    if (messages.length === 0 && dataConsentGiven === null) {
      setShowConsentModal(true)
      return
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInput("")
    setIsLoading(true)

    try {
      // Call the AI API endpoint
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          includeUserData: dataConsentGiven === true,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get response")
      }

      const data = await response.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error("Chat error:", error)
      // Show error message to user
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "I apologize, but I'm having trouble responding right now. Please try again in a moment.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleConsentResponse = (consent: boolean) => {
    setDataConsentGiven(consent)
    setShowConsentModal(false)
    // Proceed with sending the message
    if (input.trim()) {
      handleSendMessage()
    }
  }

  const handleNewSession = () => {
    setMessages([])
    setDataConsentGiven(null)
    setInput("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleSaveInsight = async (message: Message) => {
    setSavingMessageId(message.id)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        console.error("User not authenticated")
        return
      }

      const { error } = await supabase
        .from("saved_insights")
        .insert({
          user_id: user.id,
          content: message.content,
          source: "ai_chat",
        })

      if (error) {
        console.error("Error saving insight:", error.message)
        return
      }

      // Mark message as saved in local state
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === message.id ? { ...msg, saved: true } : msg
        )
      )
    } catch (error) {
      console.error("Error saving insight:", error)
    } finally {
      setSavingMessageId(null)
    }
  }

  const loadSavedInsights = async () => {
    setLoadingSavedInsights(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        console.error("User not authenticated")
        return
      }

      const { data, error } = await supabase
        .from("saved_insights")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error loading saved insights:", error.message)
        return
      }

      setSavedInsights(data || [])
    } catch (error) {
      console.error("Error loading saved insights:", error)
    } finally {
      setLoadingSavedInsights(false)
    }
  }

  const handleDeleteInsight = async (insightId: string) => {
    setDeletingInsightId(insightId)
    try {
      const { error } = await supabase
        .from("saved_insights")
        .delete()
        .eq("id", insightId)

      if (error) {
        console.error("Error deleting insight:", error.message)
        return
      }

      setSavedInsights((prev) => prev.filter((insight) => insight.id !== insightId))
    } catch (error) {
      console.error("Error deleting insight:", error)
    } finally {
      setDeletingInsightId(null)
    }
  }

  const handleOpenSavedInsights = () => {
    setShowSavedInsightsModal(true)
    loadSavedInsights()
  }

  const handleCopyMessage = async (message: Message) => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopiedMessageId(message.id)
      setTimeout(() => setCopiedMessageId(null), 2000)
    } catch (error) {
      console.error("Error copying message:", error)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] lg:h-[calc(100vh-10rem)]">
      {/* Header */}
      <PageHeader
        title="AI Therapist"
        rightContent={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleNewSession}>
              <Plus size={16} className="mr-1" />
              New Session
            </Button>
            <Button variant="outline" size="sm" onClick={handleOpenSavedInsights}>
              <BookMarked size={16} className="mr-1" />
              Saved Insights
            </Button>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Info size={18} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>
                    Your chat messages are never saved. This is an ephemeral
                    conversation for your privacy.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        }
      />

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto bg-white rounded-xl border border-gray-200 p-4 mb-4">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center">
            <div className="max-w-md">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-emerald-600 text-2xl">AI</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Welcome to AI Therapy
              </h3>
              <p className="text-gray-600 text-sm">
                I&apos;m here to support you. Feel free to share what&apos;s on your mind.
                This conversation is private and won&apos;t be saved.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === "user"
                      ? "bg-emerald-600 text-white"
                      : "bg-gray-100 text-gray-900"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  <div
                    className={`flex items-center justify-between mt-2 ${
                      message.role === "user"
                        ? "text-emerald-100"
                        : "text-gray-500"
                    }`}
                  >
                    <p className="text-xs">
                      {message.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    {/* Action buttons for AI messages - only render after mount to avoid hydration issues */}
                    {message.role === "assistant" && isMounted && (
                      <div className="flex items-center gap-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                onClick={() => handleCopyMessage(message)}
                                className="p-1 hover:bg-gray-200 rounded transition-colors"
                                aria-label="Copy message"
                              >
                                {copiedMessageId === message.id ? (
                                  <Check size={14} className="text-emerald-600" />
                                ) : (
                                  <Copy size={14} />
                                )}
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{copiedMessageId === message.id ? "Copied!" : "Copy"}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                onClick={() => handleSaveInsight(message)}
                                disabled={message.saved || savingMessageId === message.id}
                                className={`p-1 rounded transition-colors ${
                                  message.saved
                                    ? "text-emerald-600"
                                    : "hover:bg-gray-200"
                                }`}
                                aria-label={message.saved ? "Saved" : "Save insight"}
                              >
                                {savingMessageId === message.id ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : message.saved ? (
                                  <BookmarkCheck size={14} />
                                ) : (
                                  <Bookmark size={14} />
                                )}
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{message.saved ? "Saved!" : "Save insight"}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-2xl px-4 py-3">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Loader2 size={16} className="animate-spin" />
                    <span className="text-sm">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-white rounded-xl border border-gray-200 p-3">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="min-h-[60px] max-h-[150px] resize-none border-0 focus-visible:ring-0 p-2"
            rows={2}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            className="bg-emerald-600 hover:bg-emerald-700 self-end"
          >
            <Send size={18} />
          </Button>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>

      {/* Data Consent Modal */}
      <Dialog open={showConsentModal} onOpenChange={setShowConsentModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Your Data?</DialogTitle>
            <DialogDescription className="pt-4">
              Would you like to share your recent tracking data with the
              therapist for more personalized support?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <p className="text-sm text-gray-500">
              Note: Your chat messages are never saved.
            </p>
            <div className="flex gap-3">
              <Button
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                onClick={() => handleConsentResponse(true)}
              >
                Yes, share my data
              </Button>
              <Button
                variant="outline"
                className="flex-1 bg-transparent"
                onClick={() => handleConsentResponse(false)}
              >
                No, keep it private
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Saved Insights Modal */}
      <Dialog open={showSavedInsightsModal} onOpenChange={setShowSavedInsightsModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookMarked size={20} className="text-emerald-600" />
              Saved Insights
            </DialogTitle>
            <DialogDescription>
              Your saved insights from AI therapy conversations.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto space-y-3 py-4">
            {loadingSavedInsights ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 size={24} className="animate-spin text-emerald-600" />
              </div>
            ) : savedInsights.length === 0 ? (
              <div className="text-center py-8">
                <Bookmark size={40} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500 text-sm">No saved insights yet.</p>
                <p className="text-gray-400 text-xs mt-1">
                  Click the bookmark icon on AI responses to save them.
                </p>
              </div>
            ) : (
              savedInsights.map((insight) => (
                <div
                  key={insight.id}
                  className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                >
                  <p className="text-gray-900 whitespace-pre-wrap text-sm">
                    {insight.content}
                  </p>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-200">
                    <p className="text-xs text-gray-400">
                      {insight.created_at
                        ? new Date(insight.created_at).toLocaleDateString([], {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Unknown date"}
                    </p>
                    <button
                      onClick={() => handleDeleteInsight(insight.id)}
                      disabled={deletingInsightId === insight.id}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      aria-label="Delete insight"
                    >
                      {deletingInsightId === insight.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}


