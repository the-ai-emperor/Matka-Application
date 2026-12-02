import { AppPageShell } from "@/features/app/components/app-page-shell";

export default function AppHomePage() {
  return (
    <AppPageShell
      title="Home"
      description="Markets & quick navigation"
      links={[
        { label: "Markets", href: "/market" },
        { label: "Funds", href: "/funds" },
        { label: "Bid History", href: "/bids" },
        { label: "Winning History", href: "/winning-history" },
        { label: "Bonuses", href: "/bonuses" },
        { label: "More", href: "/more" },
      ]}
    />
  );
}

