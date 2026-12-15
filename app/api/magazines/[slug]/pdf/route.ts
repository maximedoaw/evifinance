import { auth } from "@clerk/nextjs/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const convexSiteUrl = process.env.NEXT_PUBLIC_CONVEX_SITE_URL;
  if (!convexSiteUrl) {
    throw new Error("Missing NEXT_PUBLIC_CONVEX_SITE_URL.");
  }

  const { getToken } = await auth();
  const token = await getToken({ template: "convex" });
  const url = new URL("/magazines/pdf", convexSiteUrl);
  url.searchParams.set("slug", slug);
  const headers = new Headers();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const upstream = await fetch(url, { headers, cache: "no-store" });
  if (!upstream.ok) {
    const messages: Record<number, string> = {
      403: "Un abonnement Premium est requis pour consulter ce numéro.",
      404: "Le PDF de ce magazine est indisponible.",
    };
    return new Response(
      messages[upstream.status] ?? "Impossible de charger le PDF.",
      { status: upstream.status },
    );
  }
  if (!upstream.body) {
    return new Response("Le PDF n’a pas pu être transmis.", { status: 502 });
  }

  return new Response(upstream.body, {
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "Content-Disposition":
        upstream.headers.get("Content-Disposition") ?? "inline",
      "Content-Type": "application/pdf",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
