import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ExternalLink, Landmark, CheckCircle2, Upload, Plus, Loader2 } from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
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
  const { user } = useAuth();
  const isAuthority = user?.role === "AUTHORITY";
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [safeError, setSafeError] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newScheme, setNewScheme] = useState({ title: "", description: "", eligibility: "", link: "" });
  const [filters, setFilters] = useState<FilterForm>({
    annualIncome: "",
    state: "",
    age: "",
    occupationCategory: "",
    gender: "",
    profileCategory: "GENERAL",
  });
  const [incomeProofFileName, setIncomeProofFileName] = useState<string | null>(null);

  const handleAddScheme = async () => {
    if (!newScheme.title || !newScheme.description || !newScheme.eligibility) {
      toast.error("Please fill all required fields");
      return;
    }
    setAdding(true);
    try {
      const { data, error } = await supabase
        .from("schemes")
        .insert([{ ...newScheme }])
        .select()
        .single();

      if (error) throw error;

      setSchemes((prev) => [data as Scheme, ...prev]);
      setShowAddDialog(false);
      setNewScheme({ title: "", description: "", eligibility: "", link: "" });
      toast.success("Scheme added successfully!");
    } catch (err) {
      toast.error("Failed to add scheme");
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!supabase) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase.from("schemes").select("*");
        if (!mounted) return;

        const dbSchemes: Scheme[] = (data ?? []).map((row: any) => ({
          id: String(row.id),
          title: String(row.title ?? "Government Scheme"),
          description: String(row.description ?? ""),
          eligibility: String(row.eligibility ?? "See scheme details"),
          link: String(row.link ?? "").trim(),
        }));

        const realSchemes: Scheme[] = [
          {
            id: "pm-kisan",
            title: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
            description: "Direct income support of Rs. 6,000 per year to all landholding farmer families in three installments.",
            eligibility: "Landholding farmer families with cultivable land.",
            link: "https://pmkisan.gov.in/"
          },
          {
            id: "ayushman-bharat",
            title: "Ayushman Bharat (PM-JAY)",
            description: "World's largest health insurance scheme providing a cover of Rs. 5 lakhs per family per year.",
            eligibility: "Low-income families and specific occupational categories.",
            link: "https://nha.gov.in/PM-JAY"
          },
          {
            id: "pm-awas",
            title: "PM-Awas Yojana (PMAY)",
            description: "Financial assistance to provide 'Housing for All' in urban and rural areas.",
            eligibility: "Economically Weaker Section (EWS) and Low Income Group (LIG).",
            link: "https://pmay-urban.gov.in/"
          },
          {
            id: "ujjwala",
            title: "Pradhan Mantri Ujjwala Yojana (PMUY)",
            description: "Clean cooking fuel (LPG) for women from BPL households.",
            eligibility: "Adult woman belonging to a poor household.",
            link: "https://www.pmuy.gov.in/"
          },
          {
            id: "vidyalaxmi",
            title: "PM Vidyalaxmi (Education Loan)",
            description: "A single window for students to access information and apply for Educational Loans and Scholarships.",
            eligibility: "Indian students pursuing higher education in India or abroad.",
            link: "https://www.vidyalaxmi.co.in/"
          },
          {
            id: "nsp",
            title: "National Scholarship Portal (NSP)",
            description: "A common electronic portal for implementing various scholarships schemes of Central and State Governments.",
            eligibility: "Students from Class 1 to PhD levels meeting specific merit and income criteria.",
            link: "https://scholarships.gov.in/"
          },
          {
            id: "pmvvy",
            title: "Pradhan Mantri Vaya Vandana Yojana",
            description: "A pension scheme exclusively for senior citizens (60 years and above) providing guaranteed returns.",
            eligibility: "Senior citizens aged 60 years or above.",
            link: "https://licindia.in/Products/Pension-Plans/Pradhan-Mantri-Vaya-Vandana-Yojana"
          },
          {
            id: "scss",
            title: "Senior Citizens' Savings Scheme (SCSS)",
            description: "A government-backed savings instrument offering high interest and tax benefits for retirees.",
            eligibility: "Individuals aged 60 years or above. Retired personnel between 55-60 can also apply.",
            link: "https://www.indiapost.gov.in/"
          }
        ];

        // Combine both lists and remove duplicates by title
        const allSchemes = [...realSchemes, ...dbSchemes];
        const uniqueSchemes = Array.from(new Map(allSchemes.map(item => [item.title, item])).values());
        
        setSchemes(uniqueSchemes);
      } catch (err) {
        console.error("Failed to load schemes:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => { mounted = false; };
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
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Government Schemes"
        description="Explore civic schemes and programs you may be eligible for."
        actions={
          isAuthority && (
            <Button onClick={() => setShowAddDialog(true)} className="bg-gradient-primary">
              <Plus className="h-4 w-4 mr-1.5" /> Add New Scheme
            </Button>
          )
        }
      />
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

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Government Scheme</DialogTitle>
            <DialogDescription>
              Enter the details of the new civic scheme. It will be immediately visible to all citizens.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label htmlFor="sTitle">Scheme Title *</Label>
              <Input
                id="sTitle"
                placeholder="e.g. PM-KISAN (Landholding farmers)"
                value={newScheme.title}
                onChange={(e) => setNewScheme({ ...newScheme, title: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sDesc">Description *</Label>
              <Textarea
                id="sDesc"
                rows={3}
                placeholder="Brief summary of what the scheme provides..."
                value={newScheme.description}
                onChange={(e) => setNewScheme({ ...newScheme, description: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sElig">Eligibility Criteria *</Label>
              <Textarea
                id="sElig"
                rows={2}
                placeholder="Who is eligible? (e.g. Annual income below 2L...)"
                value={newScheme.eligibility}
                onChange={(e) => setNewScheme({ ...newScheme, eligibility: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sLink">Official Webpage Link (Optional)</Label>
              <Input
                id="sLink"
                placeholder="https://pmkisan.gov.in"
                value={newScheme.link}
                onChange={(e) => setNewScheme({ ...newScheme, link: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAddScheme} disabled={adding} className="bg-gradient-primary">
              {adding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Publish Scheme
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Schemes;
