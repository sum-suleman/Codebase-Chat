import Link from "next/link";
import { redirect } from "next/navigation";
import { FolderGit2, MessageSquare, MessageSquarePlus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { listUserConversations } from "@/lib/chat/conversations";
import { createClient } from "@/lib/supabase/server";

function formatTimestamp(iso: string): string {
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) {
    return "recently";
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(parsed));
}

export default async function ConversationsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const conversations = await listUserConversations(supabase, 50).catch(
    () => []
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-cb-text-primary">
            Conversations
          </h1>
          <p className="mt-1 text-sm text-cb-text-secondary">
            Review and resume your saved Q&amp;A threads across connected
            repositories.
          </p>
        </div>

        <Link
          href="/chat"
          className="inline-flex h-10 items-center justify-center rounded-md bg-cb-primary px-4 text-sm font-medium text-white transition-colors hover:bg-cb-primary-hover"
        >
          <MessageSquarePlus className="mr-2 h-4 w-4" />
          New Chat
        </Link>
      </div>

      {conversations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <MessageSquare className="h-10 w-10 text-cb-text-secondary" />
            <h2 className="mt-4 text-lg font-semibold text-cb-text-primary">
              No conversations yet
            </h2>
            <p className="mt-1 max-w-md text-sm text-cb-text-secondary">
              Start an AI Chat session on any indexed repository to build a
              searchable history of codebase explanations.
            </p>
            <Link
              href="/chat"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-cb-primary px-4 text-sm font-medium text-white transition-colors hover:bg-cb-primary-hover"
            >
              Start Asking Questions
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {conversations.map((conv) => (
            <Link
              key={conv.id}
              href={`/chat?conversation=${encodeURIComponent(conv.id)}`}
              className="block rounded-xl border border-cb-border bg-cb-card p-4 transition-colors hover:border-cb-primary/60 hover:bg-cb-elevated/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-cb-text-primary">
                    {conv.title}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-cb-text-secondary">
                    <Badge variant="default" className="font-mono">
                      <FolderGit2 className="mr-1 h-3 w-3" />
                      {conv.repositoryFullName}
                    </Badge>
                    <span>Updated {formatTimestamp(conv.updatedAt)}</span>
                  </div>
                </div>
                <span className="text-xs font-medium text-cb-primary">
                  Open thread →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
