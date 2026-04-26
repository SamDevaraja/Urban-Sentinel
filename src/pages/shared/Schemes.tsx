import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Landmark, CheckCircle2 } from "lucide-react";
import { mockSchemes } from "@/lib/mockData";

const Schemes = () => {
  return (
    <div className="max-w-5xl">
      <PageHeader title="Government Schemes" description="Explore civic schemes and programs you may be eligible for." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {mockSchemes.map((s) => (
          <Card key={s.id} className="p-5 hover:shadow-elevated transition-shadow flex flex-col">
            <div className="flex items-start gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground shrink-0">
                <Landmark className="h-5 w-5" />
              </div>
              <h3 className="font-semibold leading-snug">{s.title}</h3>
            </div>
            <p className="text-sm text-muted-foreground flex-1">{s.description}</p>
            <div className="mt-4 pt-4 border-t">
              <p className="text-xs font-medium text-muted-foreground mb-1.5">Eligibility</p>
              <p className="text-sm flex items-start gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
                {s.eligibility}
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-4 w-fit">
              <a href={s.link} target="_blank" rel="noreferrer">
                Learn more <ExternalLink className="h-3 w-3 ml-1.5" />
              </a>
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Schemes;
