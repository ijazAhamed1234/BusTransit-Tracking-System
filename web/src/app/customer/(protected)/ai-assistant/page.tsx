"use client";

import React, { useState } from "react";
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

  const [msgCounter, setMsgCounter] = useState(1);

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
    <div className="max-w-3xl mx-auto space-y-4">
      <Card className="border-ai-accent/30">
        <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-[8px] bg-ai-background text-ai-accent flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>{tNav("aiAssistant")}</CardTitle>
              <CardDescription className="text-xs">
                {t("aiPredictionDisclaimer")}
              </CardDescription>
            </div>
          </div>
          <Badge variant="ai">EN / தமிழ்</Badge>
        </CardHeader>

        <CardContent className="p-4 space-y-4">
          <div className="space-y-3 min-h-[300px] max-h-[420px] overflow-y-auto pr-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex items-start gap-2.5",
                  msg.role === "user" && "flex-row-reverse"
                )}
              >
                <div
                  className={cn(
                    "h-7 w-7 rounded-full flex items-center justify-center shrink-0",
                    msg.role === "assistant"
                      ? "bg-ai-background text-ai-accent"
                      : "bg-primary text-primary-foreground"
                  )}
                >
                  {msg.role === "assistant" ? (
                    <Bot className="h-4 w-4" />
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                </div>
                <div
                  className={cn(
                    "rounded-[12px] px-3.5 py-2.5 text-sm max-w-[80%] leading-relaxed",
                    msg.role === "assistant"
                      ? "bg-background border border-border text-foreground"
                      : "bg-primary text-primary-foreground"
                  )}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => sendMessage(s)}
                className="text-xs rounded-full border border-border bg-background px-3 py-1 hover:border-ai-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                {s}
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
            />
            <Button type="submit" variant="ai" disabled={loading || !input.trim()}>
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{t("send")}</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
