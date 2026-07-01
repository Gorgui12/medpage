// app/dashboard/page.js
import { getOwnedSite } from "@/lib/getOwnedSite";
import { redirect } from "next/navigation";
import Appointment from "@/models/Appointment";
import Link from "next/link";
import {
  ExternalLink,
  CalendarClock,
  CalendarCheck2,
  Globe,
  ArrowRight,
} from "lucide-react";

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "medpage.com";

export default async function DashboardOverviewPage() {
  const { site } = await getOwnedSite();

  // Si le compte n'a pas encore de site (cas théorique avec ce flux,
  // mais on protège quand même), on renvoie vers la création.
  if (!site) {
    redirect("/");
  }

  const [newCount, totalCount] = await Promise.all([
    Appointment.countDocuments({ siteId: site._id, status: "new" }),
    Appointment.countDocuments({ siteId: site._id }),
  ]);

  const liveUrl = `https://${site.subdomain}.${ROOT_DOMAIN}`;

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-start justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Bonjour, {site.doctorName}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Voici un aperçu de votre site et de votre activité.
          </p>
        </div>

        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg px-3 py-2 transition"
        >
          Voir mon site
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* --- Statut du site --- */}
      <div
        className={`rounded-2xl p-5 mb-6 flex items-center gap-3 ${
          site.isPublished ? "bg-teal-50 border border-teal-100" : "bg-amber-50 border border-amber-100"
        }`}
      >
        <Globe className={`h-5 w-5 ${site.isPublished ? "text-teal-600" : "text-amber-600"}`} />
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-800">
            {site.isPublished ? "Votre site est en ligne" : "Votre site n'est pas encore actif"}
          </p>
          <p className="text-xs text-slate-500">
            {site.isPublished
              ? `Visible publiquement sur ${site.subdomain}.${ROOT_DOMAIN}`
              : "Activez votre abonnement pour le rendre visible publiquement."}
          </p>
        </div>
        {!site.isPublished && (
          <Link
            href="/dashboard/abonnement"
            className="text-sm font-semibold text-amber-700 hover:text-amber-900 inline-flex items-center gap-1 shrink-0"
          >
            Activer
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* --- Cartes de stats --- */}
      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <StatCard
          icon={<CalendarClock className="h-5 w-5 text-amber-600" />}
          label="Nouvelles demandes"
          value={newCount}
          accent="bg-amber-50"
        />
        <StatCard
          icon={<CalendarCheck2 className="h-5 w-5 text-teal-600" />}
          label="Total des demandes"
          value={totalCount}
          accent="bg-teal-50"
        />
      </div>

      <Link
        href="/dashboard/rendez-vous"
        className="flex items-center justify-between bg-white border border-slate-100 rounded-2xl p-5 hover:border-slate-200 transition"
      >
        <div>
          <p className="font-semibold text-slate-800 text-sm">Gérer mes rendez-vous</p>
          <p className="text-xs text-slate-400 mt-0.5">
            Consultez et traitez les demandes de vos patients
          </p>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-400" />
      </Link>
    </div>
  );
}

function StatCard({ icon, label, value, accent }) {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-5">
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center mb-3 ${accent}`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}
