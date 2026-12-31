"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Send, Sparkles, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
}

export default function CustomerAiAssistantPage() {
  const locale = useLocale() as Locale;
  const t = useTranslations("customer");
  const tNav = useTranslations("nav");

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "greeting",
      role: "assistant",
      text: t("aiGreeting"),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [msgCounter, setMsgCounter] = useState(1);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const suggestions =
    locale === "ta"
      ? [
          "உக்கடம் செல்லும் அடுத்த பேருந்து எப்போது வரும்?",
          "சிங்காநல்லூர் வழித்தடம் 204 நிலை என்ன?",
          "தாமதமான பேருந்துகள் எவை?",
        ]
      : [
          "When is the next bus to Ukkadam?",
          "Status of Route 204 to Singanallur?",
          "Are any buses delayed right now?",
        ];

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextId = msgCounter;
    setMsgCounter((c) => c + 2);
    const userMsg: ChatMessage = {
      id: `u-${nextId}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, locale }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${nextId + 1}`,
          role: "assistant",
          text: data.reply || t("aiGreeting"),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${nextId + 1}`,
          role: "assistant",
          text: "Unable to reach assistant service.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="border-ai-accent/30 shadow-sm overflow-hidden">
        <CardHeader className="pb-3.5 flex flex-row items-center justify-between gap-3 border-b border-border bg-gradient-to-r from-ai-background/60 via-card to-card">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-[10px] bg-ai-background text-ai-accent border border-ai-accent/25 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">{tNav("aiAssistant")}</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                {t("aiPredictionDisclaimer")}
              </CardDescription>
            </div>
          </div>
          <Badge variant="ai" className="shrink-0">
            EN / தமிழ்
          </Badge>
        </CardHeader>

        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="space-y-4 min-h-[320px] max-h-[440px] overflow-y-auto pr-1">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex items-end gap-2.5",
                    isUser && "flex-row-reverse"
                  )}
                >
                  <div
                    className={cn(
                      "h-8 w-8 rounded-full flex items-center justify-center shrink-0 border",
                      isUser
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-ai-background text-ai-accent border-ai-accent/25"
                    )}
                  >
                    {isUser ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>
                  <div
                    className={cn(
                      "px-4 py-2.5 text-sm max-w-[80%] leading-relaxed shadow-xs",
                      isUser
                        ? "bg-primary text-primary-foreground rounded-[16px] rounded-br-[4px]"
                        : "bg-background border border-border text-foreground rounded-[16px] rounded-bl-[4px]"
                    )}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {loading ? (
              <div className="flex items-end gap-2.5" aria-live="polite">
                <div className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 border bg-ai-background text-ai-accent border-ai-accent/25">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-[16px] rounded-bl-[4px] bg-background border border-border px-4 py-3 shadow-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-ai-accent/70 animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 rounded-full bg-ai-accent/70 animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 rounded-full bg-ai-accent/70 animate-bounce" />
                  </div>
                </div>
              </div>
            ) : null}
            <div ref={messagesEndRef} />
          </div>

          <div className="flex flex-wrap gap-2 pt-3 border-t border-border/70">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(s)}
                className="inline-flex items-center gap-1.5 text-xs rounded-full border border-border bg-background/80 px-3 py-1.5 hover:border-ai-accent/60 hover:bg-ai-background/50 text-muted-foreground hover:text-foreground transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                <Sparkles className="h-3 w-3 text-ai-accent shrink-0" />
                <span>{s}</span>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("askAiPlaceholder")}
              disabled={loading}
              className="bg-background"
            />
            <Button
              type="submit"
              variant="ai"
              disabled={loading || !input.trim()}
              className="shrink-0"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{t("send")}</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
