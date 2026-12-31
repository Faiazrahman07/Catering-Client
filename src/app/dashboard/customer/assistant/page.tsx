"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { authClient } from "@/lib/auth-client";
import {
  getFriendlyErrorMessage,
  parseJsonSafely,
  sanitizeApiMessage,
} from "@/lib/api-error";
import { Bot, Send, User, Sparkles } from "lucide-react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function AssistantPage() {
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const suggestions = [
    "Suggest a birthday package",
    "Catering for 100 guests",
    "Packages within 40,000 BDT",
  ];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    const userMessage = message.trim();

    if (!userMessage || loading) return;

    if (userMessage.length > 2000) {
      const validationMessage =
        "Your message is too long. Please keep it under 2000 characters.";
      setError(validationMessage);
      toast.error(validationMessage);
      return;
    }

    
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
      },
    ]);

    setMessage("");
    setLoading(true);
    setError("");

    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error(
          "Unable to generate authentication token. Please login again."
        );
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/chat`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },

          credentials: "include",

          body: JSON.stringify({
            message: userMessage,
          }),
        }
      );

      const result = await parseJsonSafely<{
        success?: boolean;
        message?: string;
        data?: { reply?: string };
      }>(response);

      if (!response.ok || !result?.success || !result.data?.reply) {
        throw new Error(
          sanitizeApiMessage(
            result?.message,
            response.status
          ) || "Unable to get a response from CaterPro Assistant."
        );
      }

      const reply = result.data.reply;

      // Show AI response
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: reply,
        },
      ]);
    } catch (requestError) {
      console.error("CaterPro Assistant Error:", requestError);

      const message = getFriendlyErrorMessage(
        requestError,
        "Something went wrong. Please try again!"
      );

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="Customer">
      <div className="mx-auto max-w-4xl">

      
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10">
            <Bot size={28} className="text-teal-400" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">
              CaterPro Assistant
            </h1>

            <p className="text-sm text-slate-400">
              Your personal AI catering assistant
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">

        <div className="flex items-center gap-3 border-b border-zinc-800 p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-500/10">
            <Bot className="text-teal-400" size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              CaterPro AI
            </h2>

            <p className="flex items-center gap-2 text-xs text-green-400">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              Ready to assist
            </p>
          </div>
        </div>

        
        <div className="min-h-[400px] space-y-6 overflow-x-hidden p-4 sm:p-6">

  
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-teal-500/10 p-2">
              <Bot size={20} className="text-teal-400" />
            </div>

            <div className="min-w-0 max-w-xl rounded-2xl rounded-tl-none bg-zinc-800 p-4">
              <p className="break-words text-sm leading-7 text-slate-200">
                Hello! Welcome to CaterPro. I&apos;m your AI catering
                assistant. Tell me about your event, guest count,
                budget and food preferences. I&apos;ll help you find
                suitable catering packages!
              </p>
            </div>
          </div>

          {messages.map((chat, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 ${
                chat.role === "user" ? "justify-end" : ""
              }`}
            >
              {chat.role === "assistant" && (
                <div className="rounded-full bg-teal-500/10 p-2">
                  <Bot size={20} className="text-teal-400" />
                </div>
              )}

              <div
                className={`min-w-0 max-w-xl rounded-2xl p-4 ${
                  chat.role === "user"
                    ? "rounded-tr-none bg-teal-500 text-black"
                    : "rounded-tl-none bg-zinc-800 text-slate-200"
                }`}
              >
                <p className="whitespace-pre-wrap break-words text-sm leading-7">
                  {chat.content}
                </p>
              </div>

              {chat.role === "user" && (
                <div className="rounded-full bg-zinc-800 p-2">
                  <User size={20} className="text-slate-300" />
                </div>
              )}
            </div>
          ))}

          {/* Loading Indicator */}
          {loading && (
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-teal-500/10 p-2">
                <Bot size={20} className="text-teal-400" />
              </div>

              <div className="rounded-2xl rounded-tl-none bg-zinc-800 px-5 py-4">
                <p className="animate-pulse text-sm text-slate-400">
                  CaterPro AI is thinking...
                </p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="ml-12 rounded-xl border border-red-500/30 bg-red-500/10 p-3">
              <p className="text-sm text-red-400">
                {error}
              </p>
            </div>
          )}

          {/* Suggestions */}
          {messages.length === 0 && (
            <div className="ml-12">
              <div className="mb-3 flex items-center gap-2 text-xs text-slate-400">
                <Sparkles size={15} className="text-teal-400" />
                Try asking
              </div>

              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setMessage(suggestion)}
                    className="rounded-full border border-zinc-700 px-4 py-2 text-xs text-slate-300 transition hover:border-teal-500 hover:text-teal-400"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Message Input */}
        <div className="border-t border-zinc-800 p-5">
          <form
            onSubmit={handleSendMessage}
            className="flex items-center gap-3"
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask anything about catering..."
              maxLength={2000}
              disabled={loading}
              aria-label="Message for CaterPro Assistant"
              className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-teal-500 disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={!message.trim() || loading}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500 text-black transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              <Send size={19} />
            </button>
          </form>

          <p className="mt-3 text-center text-xs text-slate-500">
            Powered by Gemini AI · CaterPro Assistant
          </p>
        </div>

      </div>
      </div>
    </DashboardLayout>
  );
}