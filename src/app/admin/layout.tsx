import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import RoleSidebar from '@/components/admin/RoleSidebar'
import Header from '@/components/layout/Header'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  // Дозволяємо доступ тільки адміну та модератору
  if (!session || (session.user.role !== 'admin' && session.user.role !== 'moderator')) {
    redirect('/')
  }

  return (
    <>
      <Header />
      <div className="flex min-h-screen">
        <RoleSidebar />
        <main className="flex-1 p-6 md:p-8 overflow-x-hidden">{children}</main>
      </div>
    </>
  )
}
