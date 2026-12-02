import { AppPageShell } from "@/features/app/components/app-page-shell";

export default function MorePage() {
  return (
    <AppPageShell
      title="More"
      description="Guides, charts, rates, and support."
      links={[
        { label: "Charts", href: "/more/charts" },
        { label: "Game Rates", href: "/more/game-rates" },
        { label: "How to Play", href: "/more/how-to-play" },
        { label: "Referrals", href: "/more/referrals" },
        { label: "Support", href: "/more/support" },
      ]}
    />
  );
}

