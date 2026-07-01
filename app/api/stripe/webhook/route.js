// app/api/stripe/webhook/route.js
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Site from "@/models/Site";
import { stripe } from "@/lib/stripe";

/**
 * IMPORTANT : Stripe envoie le corps brut (raw body) et signe la requête.
 * On ne doit JAMAIS faire confiance à un appel direct sur cette route :
 * seule une requête signée par Stripe avec le bon secret est acceptée.
 * C'est ce qui empêche quelqu'un de publier son site sans payer en
 * appelant cette route "à la main".
 */
export async function POST(request) {
  const body = await request.text(); // body brut, pas du JSON parsé
  const signature = request.headers.get("stripe-signature");

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Signature Stripe invalide :", err.message);
    return NextResponse.json({ error: "Signature invalide." }, { status: 400 });
  }

  await dbConnect();

  switch (event.type) {
    // --- Paiement initial réussi : on publie le site ---
    case "checkout.session.completed": {
      const session = event.data.object;
      const subdomain = session.metadata?.subdomain;

      if (subdomain) {
        await Site.findOneAndUpdate(
          { subdomain },
          {
            isPublished: true,
            stripeSubscriptionId: session.subscription,
            stripeSubscriptionStatus: "active",
          }
        );
        console.log(`✅ Site activé : ${subdomain}`);
      }
      break;
    }

    // --- Échec de paiement récurrent : on note le statut, sans dépublier tout de suite ---
    case "invoice.payment_failed": {
      const invoice = event.data.object;
      await Site.findOneAndUpdate(
        { stripeSubscriptionId: invoice.subscription },
        { stripeSubscriptionStatus: "past_due" }
      );
      break;
    }

    // --- Abonnement annulé : on dépublie le site ---
    case "customer.subscription.deleted": {
      const subscription = event.data.object;
      await Site.findOneAndUpdate(
        { stripeSubscriptionId: subscription.id },
        { isPublished: false, stripeSubscriptionStatus: "canceled" }
      );
      break;
    }

    default:
      // On ignore les autres types d'événements pour l'instant
      break;
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
