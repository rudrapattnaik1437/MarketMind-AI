import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  badge?: string;
  children?: React.ReactNode;
}

export function ModulePlaceholder({
  title,
  description,
  badge = "Initialized",
  children,
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Badge variant="secondary">{badge}</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{title} Module</CardTitle>
          <CardDescription>
            Scaffolded and ready for implementation.
          </CardDescription>
        </CardHeader>
        {children ? <CardContent>{children}</CardContent> : null}
      </Card>
    </div>
  );
}
