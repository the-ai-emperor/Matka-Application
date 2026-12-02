import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";

export function AdminPageShell({
  title,
  description,
  links,
}: {
  title: string;
  description?: string;
  links?: { label: string; href: string }[];
}) {
  return (
    <Card className="border-border/70">
      <CardHeader>
        <CardTitle className="font-heading text-lg font-bold">{title}</CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
      </CardHeader>
      {links && links.length > 0 ? (
        <CardContent className="flex flex-wrap gap-2">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg border border-border/70 bg-muted/40 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/10"
            >
              {item.label}
            </Link>
          ))}
        </CardContent>
      ) : null}
    </Card>
  );
}

