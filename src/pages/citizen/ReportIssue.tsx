import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { MapPin, Upload, X, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { issueCategories, mockIssues } from "@/lib/mockData";
import { toast } from "sonner";

const ReportIssue = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showDuplicate, setShowDuplicate] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const next = [...images];
    Array.from(files).forEach((f) => {
      if (next.length >= 10) return;
      next.push(URL.createObjectURL(f));
    });
    setImages(next);
  };

  const useCurrentLocation = () => {
    setLocation("Detecting…");
    setTimeout(() => setLocation("MG Road, Sector 14 (auto-detected)"), 700);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !category || !description || !location) {
      toast.error("Please fill all required fields");
      return;
    }
    // Mock duplicate check
    const dup = mockIssues.find(
      (i) => i.title.toLowerCase().includes(title.toLowerCase().slice(0, 8)) && title.length > 8,
    );
    if (dup && !showDuplicate) {
      setShowDuplicate(true);
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
    }, 900);
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto">
        <Card className="p-10 text-center animate-fade-in">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10 mb-4">
            <CheckCircle2 className="h-9 w-9 text-success" />
          </div>
          <h2 className="text-2xl font-bold">Report submitted!</h2>
          <p className="text-muted-foreground mt-2">
            Thank you for keeping the city accountable. We'll notify you as it progresses.
          </p>
          <div className="flex gap-2 justify-center mt-6">
            <Button variant="outline" onClick={() => navigate("/my-reports")}>View my reports</Button>
            <Button onClick={() => { setSuccess(false); setTitle(""); setCategory(""); setDescription(""); setLocation(""); setImages([]); }}>
              Report another
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="Report an Issue" description="CivicLens — your eyes on the city. Help us help you." />

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card className="p-5 sm:p-6 space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" placeholder="e.g. Pothole near MG Road" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {issueCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="location">Location *</Label>
              <div className="flex gap-2">
                <Input id="location" placeholder="Street, area, landmark" value={location} onChange={(e) => setLocation(e.target.value)} />
                <Button type="button" variant="outline" size="icon" onClick={useCurrentLocation} title="Use current location">
                  <MapPin className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description *</Label>
            <Textarea id="description" rows={4} placeholder="Describe the issue with as much detail as possible…" value={description} onChange={(e) => setDescription(e.target.value)} />
            <p className="text-xs text-muted-foreground">{description.length} / 500</p>
          </div>

          <div className="space-y-2">
            <Label>Photos (optional, max 10)</Label>
            <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed cursor-pointer py-8 px-4 hover:bg-muted/50 transition-colors">
              <Upload className="h-7 w-7 text-muted-foreground mb-2" />
              <p className="text-sm font-medium">Click to upload images</p>
              <p className="text-xs text-muted-foreground mt-0.5">PNG, JPG up to 5MB each</p>
              <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleFiles(e.target.files)} />
            </label>
            {images.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-2">
                {images.map((src, i) => (
                  <div key={i} className="relative aspect-square group">
                    <img src={src} alt="" className="w-full h-full object-cover rounded-md border" />
                    <button
                      type="button"
                      onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 h-6 w-6 rounded-full bg-background/90 border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" disabled={submitting} className="bg-gradient-primary hover:opacity-90">
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Report
          </Button>
        </div>
      </form>

      {/* Duplicate warning */}
      <Dialog open={showDuplicate} onOpenChange={setShowDuplicate}>
        <DialogContent>
          <DialogHeader>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-warning/10 mb-2">
              <AlertTriangle className="h-6 w-6 text-warning" />
            </div>
            <DialogTitle>Possible duplicate report</DialogTitle>
            <DialogDescription>
              We found a similar issue already reported in this area. You can still submit if it's a different problem.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDuplicate(false)}>Review</Button>
            <Button onClick={() => { setShowDuplicate(false); handleSubmit({ preventDefault: () => {} } as any); }}>
              Submit anyway
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReportIssue;
