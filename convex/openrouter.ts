import { action, ActionCtx } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

export const chat = action({
  args: {
    message: v.string(),
  },
  handler: async (ctx: ActionCtx, args: { message: string }): Promise<string> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated call to chatbot action");
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error("OPENROUTER_API_KEY is not set on the Convex Dashboard. Please add it to start chatting.");
    }

    // 1. Fetch existing chat history from Convex
    const previousMessages = await ctx.runQuery(api.messages.list);

    // 2. Persist the new user message in the database
    await ctx.runMutation(api.messages.send, {
      role: "user",
      content: args.message,
    });

    // 3. Format messages for OpenRouter
    // We limit history to the last 20 messages to keep context optimized
    const formattedHistory = previousMessages.slice(-20).map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    const messages = [
      {
        role: "system",
        content: "You are a helpful and intelligent AI assistant inside the Freesite Dashboard. Keep your responses concise, highly professional, and format them nicely in markdown if appropriate.",
      },
      ...formattedHistory,
      {
        role: "user",
        content: args.message,
      },
    ];

    // 4. Call OpenRouter API via standard secure fetch
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://freesite.dev",
        "X-Title": "Freesite Chatbot",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash", // Premium and fast Gemini-2.5-flash model on OpenRouter
        messages: messages,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content ?? "I could not generate a reply. Please try again.";

    // 5. Persist the assistant's reply in the database
    await ctx.runMutation(api.messages.send, {
      role: "assistant",
      content: reply,
    });

    return reply;
  },
});
