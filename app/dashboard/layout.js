// app/dashboard/layout.js
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import DashboardSidebar from "@/app/components/dashboard/DashboardSidebar";

/**
 * Layout partagé par toutes les pages /dashboard/*. Le middleware bloque
 * déjà l'accès aux non-connectés en amont, mais on revérifie ici (defense
 * in depth) car un Server Component peut être atteint par d'autres chemins
 * (cache, prefetch...) et c'est une vérification quasi gratuite.
 */
export default async function DashboardLayout({ children }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <DashboardSidebar userEmail={session.user.email} />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
