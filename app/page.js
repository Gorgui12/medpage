// app/page.js
import SiteForm from "./components/SiteForm";

export const metadata = {
  title: "MedPage — Créez le site de votre cabinet en 2 minutes",
  description:
    "Générez un mini-site professionnel optimisé SEO pour votre cabinet médical, kiné ou clinique, accessible instantanément sur votre propre sous-domaine.",
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 sm:py-20 px-4">
      <div className="max-w-2xl mx-auto text-center mb-10">
        <p className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-teal-50 text-teal-700 mb-4">
          MedPage
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-3">
          Votre site de cabinet, en ligne en 2 minutes
        </h1>
        <p className="text-slate-500 text-base">
          Remplissez vos informations, prévisualisez votre page, et activez-la.
          Aucune compétence technique requise.
        </p>
      </div>

      <SiteForm />
    </main>
  );
}
