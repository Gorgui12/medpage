// app/components/ActivateButton.jsx
"use client";

import { useState } from "react";
import { Loader2, CreditCard } from "lucide-react";

export default function ActivateButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleActivate() {
    setError(null);
    setIsLoading(true);

    try {
      // Plus besoin de transmettre subdomain/editToken : la route lit
      // la session Auth.js pour retrouver le site du médecin connecté.
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Une erreur est survenue.");
        setIsLoading(false);
        return;
      }

      // Redirection vers la page de paiement hébergée par Stripe
      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError("Impossible de contacter le serveur.");
      setIsLoading(false);
    }
  }

  return (
    <div className="mb-3">
      <button
        onClick={handleActivate}
        disabled={isLoading}
        className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-white font-semibold bg-slate-900 hover:bg-slate-800 transition disabled:opacity-60"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <CreditCard className="h-4 w-4" />
        )}
        {isLoading ? "Redirection vers le paiement..." : "Activer mon site (paiement)"}
      </button>
      {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
    </div>
  );
}
