import { redirect } from "next/navigation";
import { createClient, getCachedProfile } from "@/lib/supabase/server";
import {
  listUserGitHubConnections,
  type GitHubConnectionSummary,
} from "@/lib/providers/github/connections";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GitHubConnections } from "@/components/settings/github-connections";
import { ProfileForm } from "@/components/settings/profile-form";
import { SecurityForm } from "@/components/settings/security-form";

interface SettingsPageProps {
  searchParams: Promise<{
    github?: string | string[];
    github_error?: string | string[];
  }>;
}

function getSingleParam(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const resolvedSearchParams = await searchParams;
  const statusParam = getSingleParam(resolvedSearchParams.github);
  const errorParam = getSingleParam(resolvedSearchParams.github_error);

  const profile = await getCachedProfile(user.id);

  let githubConnections: GitHubConnectionSummary[] = [];
  let githubLoadFailed = false;

  try {
    githubConnections = await listUserGitHubConnections(supabase);
  } catch {
    githubLoadFailed = true;
  }

  const displayName =
    profile?.display_name ||
    user.user_metadata?.full_name ||
    "Developer";

  const avatarUrl = profile?.avatar_url || "";

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-cb-text-primary">
          Settings
        </h1>

        <p className="text-sm text-cb-text-secondary">
          Manage your connected GitHub accounts, profile, and account security.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Connected Accounts</CardTitle>

          <CardDescription>
            Connect your GitHub personal account or organizations to import
            repositories into Codebase Chat.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <GitHubConnections
            connections={githubConnections}
            statusParam={statusParam}
            errorParam={errorParam}
            loadFailed={githubLoadFailed}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>

          <CardDescription>
            Update your profile picture and personal information.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ProfileForm
            initialDisplayName={displayName}
            initialAvatarUrl={avatarUrl}
            email={user.email || ""}
            userId={user.id}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Security</CardTitle>

          <CardDescription>
            Change your password and keep your account secure.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <SecurityForm />
        </CardContent>
      </Card>
    </div>
  );
}
