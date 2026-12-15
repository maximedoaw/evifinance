import { httpRouter } from "convex/server";

import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";

const http = httpRouter();88585

http.route({
  path: "/magazines/pdf",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const slug = new URL(request.url).searchParams.get("slug");
    if (!slug) {
      return new Response("Un numéro est requis.", { status: 400 });
    }

    const access = await ctx.runQuery(internal.magazines.getPdfAccess, { slug });
    if (access === null) {
      return new Response("Magazine introuvable.", { status: 404 });
    }
    if (access.status === "forbidden") {
      return new Response("Un abonnement Premium est requis.", {
        status: 403,
      });
    }
    if (access.status === "unavailable") {
      return new Response("Le PDF de ce magazine est indisponible.", {
        status: 404,
      });
    }

    const file = await ctx.storage.get(access.storageId);
    if (!file) {
      return new Response("Le PDF de ce magazine est introuvable.", {
        status: 404,
      });
    }

    const issueNumber = access.issueNumber.replace(/[^a-zA-Z0-9._-]/g, "_");
    return new Response(file, {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        "Content-Disposition": `inline; filename="${issueNumber}.pdf"`,
        "Content-Type": "application/pdf",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }),
});

export default http;
