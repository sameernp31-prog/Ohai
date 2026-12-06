import { publicCard, vCard } from "@/lib/publicCard";

/** "Save contact" (spec 7.10, P1): downloads a vCard for a public card. */
export async function GET(_req: Request, ctx: RouteContext<"/c/[handle]/vcard">) {
  const { handle } = await ctx.params;
  const data = publicCard(handle);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(vCard(data), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${handle}.vcf"`,
    },
  });
}
