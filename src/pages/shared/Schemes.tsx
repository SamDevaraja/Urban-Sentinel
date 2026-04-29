import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ExternalLink, Landmark, CheckCircle2, Upload } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Scheme } from "@/lib/types";

type ProfileCategory = "GENERAL" | "STUDENT" | "FARMER" | "SENIOR_CITIZEN";

type FilterForm = {
  annualIncome: string;
  state: string;
  age: string;
  occupationCategory: string;
  gender: string;
  profileCategory: ProfileCategory;
};

type MatchedScheme = Scheme & {
  eligible: boolean;
  reasons: string[];
  requiredDocuments: string[];
};

const Schemes = () => {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [safeError, setSafeError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterForm>({
    annualIncome: "",
    state: "",
    age: "",
    occupationCategory: "",
    gender: "",
    profileCategory: "GENERAL",
  });
  const [incomeProofFileName, setIncomeProofFileName] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!supabase) {
        if (mounted) {
          setSafeError("Unable to load schemes right now.");
          setLoading(false);
        }
        return;
      }
      try {
        const { data, error } = await supabase.schema("public").from("schemes").select("*");
        if (!mounted) return;
        if (error) {
          setSafeError("Unable to load schemes right now.");
          return;
        }
        const mapped: Scheme[] = (data ?? []).map((row: any) => ({
          id: String(row.id),
          title: String(row.title ?? "Government Scheme"),
          description: String(row.description ?? ""),
          eligibility: String(row.eligibility ?? "See scheme details"),
          link: String(row.link ?? "").trim(),
        }));
        setSchemes(mapped);
      } catch {
        if (mounted) setSafeError("Unable to load schemes right now.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const isSafeUrl = (value: string) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  };

  const parseIncomeLimit = (text: string): number | null => {
    const incomePattern = /(?:income|annual)\D{0,20}(?:below|less than|under|upto|up to|<=?)?\D{0,10}(\d[\d,]*)/i;
    const match = text.match(incomePattern);
    if (!match?.[1]) return null;
    const value = Number(match[1].replace(/,/g, ""));
    return Number.isFinite(value) ? value : null;
  };

  const getRequiredDocuments = (scheme: Scheme): string[] => {
    const text = `${scheme.title} ${scheme.description} ${scheme.eligibility}`.toLowerCase();
    const docs: string[] = ["Identity proof", "Address proof"];
    if (text.includes("income")) docs.push("Income certificate / salary proof");
    if (text.includes("student")) docs.push("Student ID / bonafide certificate");
    if (text.includes("farmer") || text.includes("agri")) docs.push("Farmer registration / land record");
    if (text.includes("senior")) docs.push("Age proof");
    if (text.includes("women") || text.includes("female")) docs.push("Gender proof (as per ID)");
    return Array.from(new Set(docs));
  };

  const normalize = (value: string) => value.trim().toLowerCase();

  const matchedSchemes = useMemo<MatchedScheme[]>(() => {
    const incomeValue = Number(filters.annualIncome);
    const ageValue = Number(filters.age);
    const hasIncome = Number.isFinite(incomeValue) && incomeValue > 0;
    const hasAge = Number.isFinite(ageValue) && ageValue > 0;
    const state = normalize(filters.state);
    const occupation = normalize(filters.occupationCategory);
    const gender = normalize(filters.gender);
    const categoryLabel = filters.profileCategory.toLowerCase().replace("_", " ");

    return schemes.map((scheme) => {
      const text = `${scheme.title} ${scheme.description} ${scheme.eligibility}`.toLowerCase();
      const reasons: string[] = [];
      let eligible = true;

      const incomeLimit = parseIncomeLimit(text);
      if (incomeLimit && hasIncome) {
        if (incomeValue <= incomeLimit) reasons.push(`Income within scheme limit (<= Rs. ${incomeLimit.toLocaleString("en-IN")})`);
        else eligible = false;
      } else if (!incomeLimit && hasIncome) {
        reasons.push("No strict income limit mentioned in scheme data");
      }

      if (state) {
        if (!text.includes("state specific") || text.includes(state)) reasons.push(`State preference considered: ${filters.state}`);
        else eligible = false;
      }

      if (hasAge) {
        if (text.includes("senior")) {
          if (ageValue >= 60) reasons.push("Matches senior citizen condition");
          else eligible = false;
        } else if (text.includes("student")) {
          if (ageValue <= 30) reasons.push("Age aligns with student-focused scheme");
          else eligible = false;
        }
      }

      if (occupation && (text.includes(occupation) || scheme.eligibility.toLowerCase().includes(occupation))) {
        reasons.push(`Occupation/category matched: ${filters.occupationCategory}`);
      }

      if (gender) {
        if (text.includes("women") || text.includes("female")) {
          if (gender === "female" || gender === "woman" || gender === "women") reasons.push("Gender-specific eligibility matched");
          else eligible = false;
        } else {
          reasons.push("No gender restriction found");
        }
      }

      if (filters.profileCategory !== "GENERAL") {
        if (text.includes(categoryLabel) || (filters.profileCategory === "SENIOR_CITIZEN" && text.includes("senior"))) {
          reasons.push(`${categoryLabel} profile preference matched`);
        } else {
          eligible = false;
        }
      }

      if (reasons.length === 0) reasons.push("Basic scheme conditions can be reviewed with authority");

      return {
        ...scheme,
        eligible,
        reasons,
        requiredDocuments: getRequiredDocuments(scheme),
      };
    });
  }, [filters, schemes]);

  const eligibleSchemes = matchedSchemes.filter((s) => s.eligible);
  const otherSchemes = matchedSchemes.filter((s) => !s.eligible);

  return (
    <div className="max-w-5xl">
      <PageHeader title="Government Schemes" description="Explore civic schemes and programs you may be eligible for." />
      <Card className="p-5 mb-4 space-y-4">
        <h3 className="font-semibold">Eligibility Matching</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="annualIncome">Annual family income (Rs.)</Label>
            <Input
              id="annualIncome"
              type="number"
              min={0}
              value={filters.annualIncome}
              onChange={(e) => setFilters((prev) => ({ ...prev, annualIncome: e.target.value }))}
              placeholder="e.g. 250000"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="state">State</Label>
            <Input
              id="state"
              value={filters.state}
              onChange={(e) => setFilters((prev) => ({ ...prev, state: e.target.value }))}
              placeholder="e.g. Karnataka"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              type="number"
              min={0}
              value={filters.age}
              onChange={(e) => setFilters((prev) => ({ ...prev, age: e.target.value }))}
              placeholder="e.g. 27"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="occupationCategory">Occupation / Category</Label>
            <Input
              id="occupationCategory"
              value={filters.occupationCategory}
              onChange={(e) => setFilters((prev) => ({ ...prev, occupationCategory: e.target.value }))}
              placeholder="e.g. farmer, labor, student"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="gender">Gender</Label>
            <Input
              id="gender"
              value={filters.gender}
              onChange={(e) => setFilters((prev) => ({ ...prev, gender: e.target.value }))}
              placeholder="e.g. female"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profileCategory">Profile type</Label>
            <select
              id="profileCategory"
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={filters.profileCategory}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, profileCategory: e.target.value as ProfileCategory }))
              }
            >
              <option value="GENERAL">General</option>
              <option value="STUDENT">Student</option>
              <option value="FARMER">Farmer</option>
              <option value="SENIOR_CITIZEN">Senior Citizen</option>
            </select>
          </div>
        </div>
      </Card>

      <Card className="p-5 mb-4 space-y-3">
        <h3 className="font-semibold">Income Proof Upload</h3>
        <label className="flex items-center gap-3 rounded-lg border border-dashed p-4 cursor-pointer hover:bg-muted/40 transition-colors">
          <Upload className="h-4 w-4" />
          <span className="text-sm">{incomeProofFileName ?? "Upload income certificate / salary proof"}</span>
          <input
            type="file"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setIncomeProofFileName(e.target.files?.[0]?.name ?? null)}
          />
        </label>
        {incomeProofFileName && (
          <p className="text-xs text-muted-foreground">Status: Pending Verification</p>
        )}
        <p className="text-xs text-muted-foreground">
          Income proof can be verified manually by authority. DigiLocker verification can be added in future.
        </p>
      </Card>

      {loading ? (
        <Card className="p-6 text-sm text-muted-foreground">Loading schemes...</Card>
      ) : safeError ? (
        <Card className="p-6 text-sm text-muted-foreground">{safeError}</Card>
      ) : schemes.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">No schemes available right now.</Card>
      ) : (
        <div className="space-y-5">
          <div>
            <h3 className="font-semibold mb-3">Eligible Schemes ({eligibleSchemes.length})</h3>
            {eligibleSchemes.length === 0 ? (
              <Card className="p-4 text-sm text-muted-foreground">No exact match found. Update your profile filters to refine results.</Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {eligibleSchemes.map((s) => (
                  <Card key={s.id} className="p-5 hover:shadow-elevated transition-shadow flex flex-col">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground shrink-0">
                        <Landmark className="h-5 w-5" />
                      </div>
                      <h3 className="font-semibold leading-snug">{s.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground flex-1">{s.description}</p>
                    <div className="mt-4 pt-4 border-t space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">Reason for eligibility</p>
                      {s.reasons.slice(0, 2).map((reason) => (
                        <p key={reason} className="text-sm flex items-start gap-1.5">
                          <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
                          {reason}
                        </p>
                      ))}
                      <p className="text-xs font-medium text-muted-foreground pt-1">Required documents</p>
                      <p className="text-sm text-muted-foreground">{s.requiredDocuments.join(", ")}</p>
                    </div>
                    {isSafeUrl(s.link) ? (
                      <Button asChild variant="outline" size="sm" className="mt-4 w-fit">
                        <a href={s.link} target="_blank" rel="noopener noreferrer">
                          Apply now <ExternalLink className="h-3 w-3 ml-1.5" />
                        </a>
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" className="mt-4 w-fit" disabled>
                        Link unavailable
                      </Button>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="font-semibold mb-3">Other Schemes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {otherSchemes.map((s) => (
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
              <p className="text-xs text-muted-foreground mt-2">Required documents: {s.requiredDocuments.join(", ")}</p>
            </div>
            {isSafeUrl(s.link) ? (
              <Button asChild variant="outline" size="sm" className="mt-4 w-fit">
                <a href={s.link} target="_blank" rel="noopener noreferrer">
                  Apply / Learn more <ExternalLink className="h-3 w-3 ml-1.5" />
                </a>
              </Button>
            ) : (
              <Button variant="outline" size="sm" className="mt-4 w-fit" disabled>
                Link unavailable
              </Button>
            )}
          </Card>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schemes;
