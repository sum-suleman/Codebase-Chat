import { redirect } from 'next/navigation'
import { getCachedUser, getCachedProfile } from '@/lib/supabase/server'
import { AppShell } from '@/components/layout/app-shell'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCachedUser()

  if (!user) {
    redirect('/login')
  }

  const profile = await getCachedProfile(user.id)

  const userFullName = profile?.display_name || user.user_metadata?.full_name || "Developer"
  const userEmail = user.email || ""
  const userAvatarUrl = profile?.avatar_url || ""

  return (
    <AppShell
      userFullName={userFullName}
      userEmail={userEmail}
      userAvatarUrl={userAvatarUrl}
    >
      {children}
    </AppShell>
  )
}