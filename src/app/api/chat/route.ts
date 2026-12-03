import { NextResponse } from "next/server";

import {
  appendConversationMessage,
  createConversation,
  deriveConversationTitle,
  getConversationWithMessages,
} from "@/lib/chat/conversations";
import { createGroundedAnswerStream } from "@/lib/chat/llm";
import { retrieveCodebaseContext } from "@/lib/chat/retrieval";
import { createClient } from "@/lib/supabase/server";
import { configuredLimit, consumeRateLimit } from "@/lib/rate-limit";
import { limitChatHistory } from "@/lib/chat/history";
import { publicErrorResponse } from "@/lib/public-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatRequestBody {
  repositoryId?: unknown;
  conversationId?: unknown;
  message?: unknown;
}

function encodeSseEvent(event: string, data: unknown): Uint8Array {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  return new TextEncoder().encode(payload);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let rateLimit;
  try {
    rateLimit = await consumeRateLimit(supabase, "chat", configuredLimit("CHAT_RATE_LIMIT_PER_HOUR", 30));
  } catch (error) {
    console.error("Chat rate limit check failed:", error);
    return NextResponse.json({ error: "Service temporarily unavailable. Please try again." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Chat request limit reached. Please try again later." }, { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds), "Cache-Control": "no-store" } });
  }

  let body: ChatRequestBody;
  try {
    body = (await request.json()) as ChatRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const question = typeof body.message === "string" ? body.message.trim() : "";
  if (!question) {
    return NextResponse.json(
      { error: "Please enter a question about your repository." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (question.length > 8000) {
    return NextResponse.json(
      { error: "Question exceeds the 8,000-character limit." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const requestedConversationId =
    typeof body.conversationId === "string" && body.conversationId.trim()
      ? body.conversationId.trim()
      : null;

  let repositoryId =
    typeof body.repositoryId === "string" ? body.repositoryId.trim() : "";
  let history: Array<{ role: "user" | "assistant"; content: string }> = [];
  let conversationId = requestedConversationId;

  if (conversationId) {
    const existing = await getConversationWithMessages(supabase, conversationId).catch(
      () => null
    );
    if (!existing) {
      return NextResponse.json(
        { error: "Conversation not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }
    repositoryId = existing.repositoryId;
    history = existing.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
  }

  if (!repositoryId) {
    return NextResponse.json(
      { error: "Please select an indexed repository first." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  let retrieval;
  try {
    retrieval = await retrieveCodebaseContext({
      userClient: supabase,
      repositoryId,
      question,
      matchCount: 8,
    });
  } catch (error) {
    const mapped = publicErrorResponse(error, 500);
    return NextResponse.json(
      { error: mapped.error },
      { status: mapped.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  let answerStream: ReadableStream<string>;
  try {
    answerStream = await createGroundedAnswerStream({
      repositoryFullName: retrieval.repository.fullName,
      question,
      history: limitChatHistory(history),
      chunks: retrieval.chunks,
      signal: request.signal,
    });
  } catch (error) {
    console.error("Starting AI response failed:", error);
    const message = "Something went wrong. Please try again.";
    return NextResponse.json(
      { error: message },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    if (!conversationId) {
      const created = await createConversation(supabase, {
        ownerId: user.id,
        repositoryId,
        title: deriveConversationTitle(question),
      });
      conversationId = created.id;
    }

    await appendConversationMessage(supabase, {
      ownerId: user.id,
      conversationId,
      role: "user",
      content: question,
    });
  } catch (error) {
    console.error("Persisting chat message failed:", error);
    const message = "Something went wrong. Please try again.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const activeConversationId = conversationId;
  const citations = retrieval.citations;

  const sseStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let disconnected = request.signal.aborted;
      const enqueue = (data: Uint8Array) => {
        if (disconnected || request.signal.aborted) return;
        try { controller.enqueue(data); } catch { disconnected = true; }
      };
      enqueue(encodeSseEvent("meta", {
        conversationId: activeConversationId,
        repositoryId,
        repositoryFullName: retrieval.repository.fullName,
        citations,
      }));

      const reader = answerStream.getReader();
      let fullAnswer = "";
      const onAbort = () => {
        disconnected = true;
        void reader.cancel().catch(() => undefined);
      };
      request.signal.addEventListener("abort", onAbort, { once: true });
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullAnswer += value;
          enqueue(encodeSseEvent("token", { text: value }));
        }
      } catch (error) {
        if (!disconnected) {
          console.error("Chat stream failed:", error);
          enqueue(encodeSseEvent("error", { error: "Something went wrong. Please try again." }));
        }
      } finally {
        const trimmedAnswer = fullAnswer.trim();
        if (trimmedAnswer) {
          try {
            const savedAssistant = await appendConversationMessage(supabase, {
              ownerId: user.id,
              conversationId: activeConversationId,
              role: "assistant",
              content: trimmedAnswer,
              citations,
            });
            enqueue(encodeSseEvent("done", {
              conversationId: activeConversationId,
              messageId: savedAssistant.id,
              citations,
            }));
          } catch (error) {
            console.error("Unable to save assistant answer:", error);
          }
        } else if (!disconnected) {
          enqueue(encodeSseEvent("error", { error: "The AI model returned an empty response." }));
        }
        request.signal.removeEventListener("abort", onAbort);
        reader.releaseLock();
        if (!disconnected) { try { controller.close(); } catch { /* Client disconnected. */ } }
      }
    },
  });

  return new Response(sseStream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
