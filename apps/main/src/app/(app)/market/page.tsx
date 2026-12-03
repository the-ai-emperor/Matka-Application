import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface MarketRedirectPageProps {
  searchParams: Promise<{ id?: string; game?: string }>;
}

export default async function MarketRedirectPage({
  searchParams,
}: MarketRedirectPageProps) {
  const { id, game } = await searchParams;

  if (id && game) {
    redirect(`/market/${id}/${game}`);
  }
  if (id) {
    redirect(`/market/${id}`);
  }
  redirect("/");
}
