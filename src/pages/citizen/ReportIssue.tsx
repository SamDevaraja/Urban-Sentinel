import { useMemo, useState } from "react";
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
import { issueCategories } from "@/lib/mockData";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

const ReportIssue = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitStage, setSubmitStage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showDuplicate, setShowDuplicate] = useState(false);
  const [latLng, setLatLng] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null);
  const { user } = useAuth();

  const imagePreviews = useMemo(() => images.map((f) => URL.createObjectURL(f)), [images]);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const next = [...images];
    Array.from(files).forEach((f) => {
      if (next.length >= 10) return;
      if (f.size > 5 * 1024 * 1024) {
        toast.error(`${f.name} is larger than 5MB.`);
        return;
      }
      next.push(f);
    });
    setImages(next);
  };

  const useCurrentLocation = () => {
    console.log("LOCATION_REQUEST_STARTED");
    if (!navigator.geolocation) {
      toast.error("Location is not supported in this browser.");
      return;
    }
    setLocation("Detecting...");
    setLatLng(null);
    setLocationAccuracy(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latitude = pos.coords.latitude;
        const longitude = pos.coords.longitude;
        const accuracy = typeof pos.coords.accuracy === "number" ? pos.coords.accuracy : null;
        setLatLng({ latitude, longitude });
        setLocationAccuracy(accuracy);
        setLocation(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        console.log("LOCATION_SUCCESS", { latitude, longitude, accuracy });
      },
      (geoError) => {
        setLocation("");
        setLatLng(null);
        setLocationAccuracy(null);
        console.log("LOCATION_ERROR", { code: geoError.code, message: geoError.message });
        toast.error("Unable to detect location. Please allow location permission or enter location manually.");
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !category || !description || !location) {
      toast.error("Please fill all required fields");
      return;
    }
    if (!supabase || !user?.id) {
      toast.error("Unable to submit right now. Please sign in again.");
      return;
    }

    setSubmitting(true);
    setSubmitStage("Checking duplicates...");
    try {
      console.log("SUBMIT_COORDINATES", {
        latitude: latLng?.latitude ?? null,
        longitude: latLng?.longitude ?? null,
      });
      const totalStart = performance.now();
      const duplicateTitleKey = title.trim().slice(0, 10);
      const dupStart = performance.now();
      const duplicateCheckPromise = supabase
        .from("civic_issues")
        .select("id,title")
        .ilike("title", `%${duplicateTitleKey}%`)
        .limit(1);
      const duplicateTimeoutPromise = new Promise<null>((resolve) => {
        window.setTimeout(() => resolve(null), 1800);
      });
      const duplicateRes = await Promise.race([duplicateCheckPromise, duplicateTimeoutPromise]);
      if (import.meta.env.DEV) {
        console.info("[report] duplicate check ms:", Math.round(performance.now() - dupStart));
      }
      if (duplicateRes && duplicateRes.data && duplicateRes.data.length > 0 && !showDuplicate) {
        setShowDuplicate(true);
        return;
      }

      setSubmitStage("Creating report...");
      const issueInsertStart = performance.now();
      const insertPayloads = [
        {
          user_id: user.id,
          title: title.trim(),
          category,
          description: description.trim(),
          status: "REPORTED",
          priority: "MEDIUM",
          location: location.trim(),
          latitude: latLng?.latitude ?? null,
          longitude: latLng?.longitude ?? null,
        },
        {
          user_id: user.id,
          title: title.trim(),
          category,
          description: description.trim(),
          status: "REPORTED",
          priority: "MEDIUM",
          exact_location: location.trim(),
          latitude: latLng?.latitude ?? null,
          longitude: latLng?.longitude ?? null,
        },
        {
          user_id: user.id,
          title: title.trim(),
          category,
          description: description.trim(),
          status: "REPORTED",
          location: location.trim(),
          latitude: latLng?.latitude ?? null,
          longitude: latLng?.longitude ?? null,
        },
      ];

      let issueInsert: { data: any; error: any } = { data: null, error: null };
      for (const payload of insertPayloads) {
        const res = await supabase.from("civic_issues").insert(payload).select("*").single();
        if (!res.error && res.data) {
          issueInsert = res;
          break;
        }
        issueInsert = res;
      }
      if (import.meta.env.DEV) {
        console.info("[report] issue insert ms:", Math.round(performance.now() - issueInsertStart));
      }

      if (issueInsert.error || !issueInsert.data) {
        toast.error("Unable to submit report right now. Please try again.");
        return;
      }

      const issueId = String((issueInsert.data as any).id);
      let primaryImageUrl: string | null = null;
      if (images.length > 0) {
        setSubmitStage("Uploading images...");
        const uploadStart = performance.now();
        const uploadResults = await Promise.all(
          images.map(async (file, idx) => {
            const filePath = `${user.id}/${issueId}/${Date.now()}-${idx}-${file.name}`;
            const uploadPromise = supabase.storage.from("issue-images").upload(filePath, file);
            const timeoutPromise = new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 15000));
            const uploadRes = await Promise.race([uploadPromise, timeoutPromise]);
            if (!uploadRes) return { ok: false as const, reason: "timeout" };
            if (uploadRes.error) return { ok: false as const, reason: "error" };
            const imageUrl = supabase.storage.from("issue-images").getPublicUrl(filePath).data.publicUrl;
            return { ok: true as const, imageUrl };
          })
        );
        if (import.meta.env.DEV) {
          console.info("[report] image upload ms:", Math.round(performance.now() - uploadStart));
        }

        const successfulUploads = uploadResults.filter((r): r is { ok: true; imageUrl: string } => r.ok);
        if (successfulUploads.length !== images.length) {
          toast.error("Some images failed to upload. Report was submitted without all images.");
        }

        if (successfulUploads.length > 0) {
          primaryImageUrl = successfulUploads[0].imageUrl;
          const imageRows = successfulUploads.map((r) => ({ issue_id: issueId, image_url: r.imageUrl }));
          const imageInsertStart = performance.now();
          await supabase.from("issue_images").insert(imageRows);
          if (import.meta.env.DEV) {
            console.info("[report] issue_images insert ms:", Math.round(performance.now() - imageInsertStart));
          }
        }
      }

      setSubmitStage("Finalizing...");
      if (primaryImageUrl) {
        const primaryUpdateStart = performance.now();
        await supabase.from("civic_issues").update({ image_url: primaryImageUrl }).eq("id", issueId);
        if (import.meta.env.DEV) {
          console.info("[report] primary image update ms:", Math.round(performance.now() - primaryUpdateStart));
        }
      }

      const historyStart = performance.now();
      await supabase.from("issue_history").insert({
        issue_id: issueId,
        status: "REPORTED",
        remark: "Issue submitted by citizen.",
        updated_by: user.full_name || "Citizen",
      });
      if (import.meta.env.DEV) {
        console.info("[report] history insert ms:", Math.round(performance.now() - historyStart));
        console.info("[report] submit total ms:", Math.round(performance.now() - totalStart));
      }

      setSuccess(true);
    } catch {
      toast.error("Unable to submit report right now. Please try again.");
    } finally {
      setSubmitting(false);
      setSubmitStage(null);
    }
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
            <Button onClick={() => { setSuccess(false); setTitle(""); setCategory(""); setDescription(""); setLocation(""); setImages([]); setLatLng(null); setLocationAccuracy(null); }}>
              Report another
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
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
              {latLng && (
                <p className="text-xs text-muted-foreground">
                  Location detected{locationAccuracy != null ? ` · Accuracy: ${Math.round(locationAccuracy)}m` : ""}
                </p>
              )}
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
                {imagePreviews.map((src, i) => (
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
            {submitting ? submitStage ?? "Submitting..." : "Submit Report"}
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
            <Button onClick={async () => { setShowDuplicate(false); await handleSubmit({ preventDefault: () => {} } as React.FormEvent); }}>
              Submit anyway
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReportIssue;
