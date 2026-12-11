"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "convex/react";
import {
  BadgeCheck,
  Check,
  ChevronRight,
  CircleHelp,
  CreditCard,
  MessageCircle,
  Newspaper,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Container } from "@/components/public/container";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";

const whatsappNumber = "237697450063";

const offerOptions = [
  {
    id: "ecomembre",
    shortTitle: "Compte gratuit",
    title: "Compte gratuit · EcoMembre",
    description:
      "Créez un compte gratuit pour lire les articles en libre accès, recevoir les alertes infos et les newsletters quotidiennes ou spéciales avant 10 h.",
    icon: Users,
    highlights: [
      "Articles en libre accès",
      "Alertes infos",
      "Newsletters quotidiennes ou spéciales",
    ],
  },
  {
    id: "premium",
    shortTitle: "Numérique Premium",
    title: "Abonnement numérique · Premium",
    description:
      "Débloquez les articles réservés aux abonnés, les éditions bihebdomadaires numériques et les magazines hors-séries en PDF.",
    icon: ShieldCheck,
    highlights: [
      "Enquêtes, dossiers et analyses financières",
      "Éditions numériques bihebdomadaires",
      "Magazines hors-séries en PDF",
    ],
  },
  {
    id: "integral",
    shortTitle: "Digital + Papier",
    title: "Formule intégrale · Digital + Papier",
    description:
      "Retrouvez tous les avantages numériques et recevez un exemplaire du journal tabloïd papier à l’adresse convenue avec l’équipe.",
    icon: Newspaper,
    highlights: [
      "Tous les avantages Premium numérique",
      "Journal tabloïd au format papier",
      "Livraison à confirmer avec le service",
    ],
  },
  {
    id: "enterprise",
    shortTitle: "Entreprises",
    title: "Offres Entreprises",
    description:
      "Des plans tarifaires personnalisés et multi-comptes, établis sur devis avec le service commercial.",
    icon: Users,
    highlights: [
      "Accès pour plusieurs collaborateurs",
      "Formule adaptée à votre organisation",
      "Devis auprès du service commercial",
    ],
  },
  {
    id: "kiosk",
    shortTitle: "Kiosque à l’unité",
    title: "Achat à l’unité · Kiosque",
    description:
      "Renseignez-vous sur l’achat ponctuel d’un numéro de magazine ou d’un article spécifique, sans abonnement récurrent.",
    icon: CreditCard,
    highlights: [
      "Numéros individuels",
      "Articles à l’unité",
      "Sans engagement récurrent",
    ],
  },
] as const;

type OfferId = (typeof offerOptions)[number]["id"];

export function OffersContent({ openInitially = false }: { openInitially?: boolean }) {
  const membership = useQuery(api.search.getCurrentMembership, {});
  const [dialogOpen, setDialogOpen] = useState(openInitially);
  const [selectedOfferId, setSelectedOfferId] = useState<OfferId>("premium");
  const selectedOffer =
    offerOptions.find((offer) => offer.id === selectedOfferId) ??
    offerOptions[1];
  const SelectedOfferIcon = selectedOffer.icon;
  const contactHref = getWhatsAppHref(
    selectedOffer.id,
    selectedOffer.title,
    membership?.hasPremiumAccess ?? false,
  );
  const genericContactHref = getWhatsAppHref(
    null,
    "Conseil sur les offres Axe Capital",
    membership?.hasPremiumAccess ?? false,
  );

  return (
    <main className="min-h-screen pb-16">
      <Container className="pt-8 sm:pt-12">
        <section className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-brand px-5 py-9 text-white shadow-xl sm:px-10 sm:py-12 lg:px-14">
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-24 size-72 rounded-full border-[34px] border-white/5"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-28 right-24 size-56 rounded-full bg-gold/10 blur-2xl"
          />
          <div className="relative max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/5 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-gold">
              <ShieldCheck aria-hidden="true" className="size-4" />
              Les offres Axe Capital
            </p>
            <h1 className="mt-5 max-w-2xl text-3xl font-extrabold leading-tight tracking-[-0.035em] sm:text-4xl lg:text-5xl">
              L’information qui accompagne vos décisions.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
              Choisissez l’accès qui correspond à vos habitudes de lecture :
              du compte gratuit aux offres numériques, papier et entreprises.
              Notre équipe vous confirme les tarifs et les modalités.
            </p>

            {membership === undefined ? (
              <p
                aria-live="polite"
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white/80"
              >
                Vérification de votre accès…
              </p>
            ) : membership.hasPremiumAccess ? (
              <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-gold/35 bg-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex items-start gap-3">
                  <BadgeCheck
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-gold"
                  />
                  <div>
                    <p className="font-bold">Vous avez déjà accès à Premium.</p>
                    <p className="mt-1 text-sm leading-6 text-white/75">
                      Votre profil Axe Capital est reconnu comme abonné numérique.
                    </p>
                  </div>
                </div>
                <Button
                  className="min-h-11 shrink-0 rounded-full bg-gold px-5 font-bold text-brand hover:bg-white"
                  onClick={() => setDialogOpen(true)}
                  type="button"
                >
                  Gérer mon offre
                </Button>
              </div>
            ) : membership.isAuthenticated ? (
              <p className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white/85">
                <Check aria-hidden="true" className="size-4 text-gold" />
                Votre compte est connecté. L’accès Premium n’est pas actif.
              </p>
            ) : (
              <p className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white/85">
                <CircleHelp aria-hidden="true" className="size-4 text-gold" />
                Connectez-vous pour vérifier si votre compte a déjà accès à
                Premium.
              </p>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button
                className="min-h-12 rounded-full bg-gold px-6 font-extrabold text-brand hover:bg-white"
                onClick={() => setDialogOpen(true)}
                type="button"
              >
                Découvrir les formules
                <ChevronRight aria-hidden="true" className="size-4" />
              </Button>
              {!membership?.hasPremiumAccess && !membership?.isAuthenticated && (
                <Link
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10"
                  href="/login"
                >
                  Me connecter
                </Link>
              )}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="offer-benefits-heading"
          className="mx-auto mt-8 grid max-w-5xl gap-4 sm:grid-cols-3"
        >
          {[
            ["Un accès adapté", "Choisissez votre façon de lire et de suivre l’actualité."],
            ["Des contenus exclusifs", "Retrouvez analyses, dossiers et éditions numériques avec Premium."],
            ["Un échange direct", "Les détails et disponibilités sont confirmés avec notre équipe."],
          ].map(([title, description]) => (
            <article
              className="rounded-2xl border border-border bg-white p-5 shadow-sm"
              key={title}
            >
              <Check aria-hidden="true" className="size-5 text-editorial-accent" />
              <h2
                className="mt-3 text-base font-extrabold text-ink"
                id={title === "Un accès adapté" ? "offer-benefits-heading" : undefined}
              >
                {title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-meta">{description}</p>
            </article>
          ))}
        </section>

        <div className="mx-auto mt-8 flex max-w-5xl flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-secondary/70 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="font-bold text-ink">Une question avant de choisir ?</p>
            <p className="mt-1 text-sm leading-6 text-meta">
              Écrivez-nous sur WhatsApp au +237 677 271 237.
            </p>
          </div>
          <a
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-bold text-white transition-colors hover:bg-brand/90"
            href={genericContactHref}
            rel="noreferrer"
            target="_blank"
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            Contacter sur WhatsApp
          </a>
        </div>
      </Container>

      <Dialog onOpenChange={setDialogOpen} open={dialogOpen}>
        <DialogContent className="flex max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-4xl flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-white p-0 sm:w-[calc(100vw-2rem)] sm:max-w-4xl">
          <DialogHeader className="shrink-0 p-4 pb-3 pr-12 sm:p-6 sm:pb-4">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-editorial-accent">
              Choisissez votre formule
            </p>
            <DialogTitle className="text-xl font-extrabold leading-tight text-ink sm:text-2xl">
              Quel accès souhaitez-vous ?
            </DialogTitle>
            <DialogDescription className="max-w-2xl leading-6">
              Comparez les accès et préparez votre demande à notre équipe.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 sm:px-6">
            <div className="grid gap-3 md:grid-cols-[minmax(12rem,0.9fr)_minmax(0,1.5fr)] md:gap-5">
              <div
                aria-label="Formules disponibles"
                className="grid grid-cols-2 gap-2 md:grid-cols-1"
                role="group"
              >
                {offerOptions.map((offer) => {
                  const Icon = offer.icon;
                  const selected = offer.id === selectedOfferId;

                  return (
                    <button
                      aria-pressed={selected}
                      className={`flex min-h-12 items-center gap-2 rounded-xl border p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:p-2.5 ${
                        selected
                          ? "border-brand bg-brand/[0.045] ring-1 ring-brand/20"
                          : "border-border bg-white hover:border-brand/40 hover:bg-secondary/50"
                      }`}
                      key={offer.id}
                      onClick={() => setSelectedOfferId(offer.id)}
                      type="button"
                    >
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                          selected ? "bg-brand text-gold" : "bg-secondary text-brand"
                        }`}
                      >
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <span className="min-w-0 text-xs font-bold leading-4 text-ink sm:text-sm">
                        {offer.shortTitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              <section
                aria-live="polite"
                className="rounded-2xl border border-border bg-secondary/60 p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-gold">
                    <SelectedOfferIcon aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-extrabold leading-snug text-ink">
                      {selectedOffer.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-meta">
                      {selectedOffer.description}
                    </p>
                  </div>
                </div>
                <ul className="mt-4 space-y-2 border-t border-border pt-4">
                  {selectedOffer.highlights.map((highlight) => (
                    <li
                      className="flex items-start gap-2 text-sm leading-5 text-ink/85"
                      key={highlight}
                    >
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-editorial-accent"
                      />
                      {highlight}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 rounded-lg bg-white/80 px-3 py-2 text-xs leading-5 text-meta">
                  Tarifs et modalités confirmés par notre équipe. Aucun paiement
                  n’est effectué depuis cette page.
                </p>
              </section>
            </div>
          </div>

          <div className="shrink-0 px-4 pb-4 sm:px-6 sm:pb-5">
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                className="min-h-11 rounded-full px-5 sm:min-w-28"
                onClick={() => setDialogOpen(false)}
                type="button"
                variant="outline"
              >
                Annuler
              </Button>
              <a
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-bold text-white transition-colors hover:bg-brand/90 sm:min-w-56"
                href={contactHref}
                rel="noreferrer"
                target="_blank"
              >
                <MessageCircle aria-hidden="true" className="size-4" />
                Continuer sur WhatsApp
              </a>
            </div>
            <p className="mt-2 text-center text-[11px] leading-4 text-meta">
              +237 677 271 237 · La formule sélectionnée sera ajoutée au message.
            </p>
          </div>
          <span className="sr-only">
            Formule sélectionnée : {selectedOffer.title}
          </span>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function getWhatsAppHref(
  offerId: OfferId | null,
  offerTitle: string,
  hasPremiumAccess: boolean,
) {
  const membership = hasPremiumAccess
    ? "Mon profil Axe Capital a déjà accès à Premium."
    : "Je souhaite connaître les conditions d’accès à cette formule.";
  const offerDetail =
    offerId === "premium"
      ? "Je souhaite l’abonnement numérique Premium."
      : offerId === "integral"
        ? "Je souhaite des renseignements sur la formule intégrale Digital + Papier."
        : offerId === "enterprise"
          ? "Je souhaite un devis pour une offre Entreprises multi-comptes."
          : offerId === "kiosk"
            ? "Je souhaite acheter un numéro ou un article à l’unité."
            : offerId === "ecomembre"
              ? "Je souhaite créer un compte gratuit EcoMembre."
              : "Je souhaite être conseillé sur les offres Axe Capital.";
  const message = [
    "Bonjour Axe Capital,",
    offerDetail,
    `Formule sélectionnée : ${offerTitle}.`,
    membership,
    "Merci de m’indiquer les tarifs et les prochaines étapes.",
  ].join("\n");

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
