// app/dashboard/site/page.js
import { getOwnedSite } from "@/lib/getOwnedSite";
import { redirect } from "next/navigation";
import SiteEditor from "@/app/components/dashboard/SiteEditor";

export default async function SiteEditPage() {
  const { site } = await getOwnedSite();

  if (!site) {
    redirect("/");
  }

  // .toObject() : on passe un objet JS simple au Client Component
  // (les Server Components ne peuvent pas sérialiser une instance Mongoose).
  const plainSite = site.toObject({ flattenObjectIds: true });

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Mon site</h1>
      <p className="text-sm text-slate-500 mb-8">
        Modifiez le contenu de votre site à tout moment. Les changements sont
        visibles publiquement dès l'enregistrement.
      </p>
      <SiteEditor initialSite={plainSite} />
    </div>
  );
}
