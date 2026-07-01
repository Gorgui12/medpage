// app/api/stripe/checkout/route.js
import { NextResponse } from "next/server";
import { getOwnedSite } from "@/lib/getOwnedSite";
import { stripe } from "@/lib/stripe";

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "medpage.com";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || `https://app.${ROOT_DOMAIN}`;

/**
 * Crée une session de paiement Stripe Checkout pour activer le site
 * du médecin actuellement connecté.
 */
export async function POST() {
  try {
    const { session: authSession, site } = await getOwnedSite();

    if (!authSession) {
      return NextResponse.json({ error: "Non connecté." }, { status: 401 });
    }
    if (!site) {
      return NextResponse.json({ error: "Aucun site associé à ce compte." }, { status: 404 });
    }

    if (site.isPublished) {
      return NextResponse.json(
        { error: "Ce site est déjà actif." },
        { status: 400 }
      );
    }

    // --- Création ou réutilisation du customer Stripe ---
    let customerId = site.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        name: site.cabinetName,
        metadata: { subdomain: site.subdomain },
      });
      customerId = customer.id;
      site.stripeCustomerId = customerId;
      await site.save();
    }

    // --- Session de paiement (abonnement mensuel) ---
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      payment_method_types: ["card"],
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID, // créé dans le dashboard Stripe
          quantity: 1,
        },
      ],
      success_url: `${APP_URL}/dashboard?payment=success`,
      cancel_url: `${APP_URL}/dashboard?payment=cancelled`,
      metadata: {
        subdomain: site.subdomain, // récupéré dans le webhook pour publier le site
      },
    });

    return NextResponse.json({ checkoutUrl: checkoutSession.url }, { status: 200 });
  } catch (err) {
    console.error("Erreur création session Stripe :", err);
    return NextResponse.json(
      { error: "Impossible de créer la session de paiement." },
      { status: 500 }
    );
  }
}
