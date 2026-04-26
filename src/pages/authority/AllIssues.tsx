import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { Search, ArrowUpRight } from "lucide-react";
import { mockIssues } from "@/lib/mockData";
import type { IssueStatus, IssuePriority } from "@/lib/types";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const AllIssues = () => {
  const [status, setStatus] = useState<IssueStatus | "ALL">("ALL");
  const [priority, setPriority] = useState<IssuePriority | "ALL">("ALL");
  const [search, setSearch] = useState("");

  const filtered = mockIssues
    .filter((i) => status === "ALL" || i.status === status)
    .filter((i) => priority === "ALL" || i.priority === priority)
    .filter((i) => !search || i.title.toLowerCase().includes(search.toLowerCase()) || i.location.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHeader title="All Issues" description="Filter, search, and manage every reported issue." />

      <Card>
        <div className="p-4 sm:p-5 border-b flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by title or location…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="flex gap-1.5 flex-wrap">
              <span className="text-xs text-muted-foreground self-center mr-1">Status:</span>
              {(["ALL", "REPORTED", "IN_PROGRESS", "RESOLVED"] as const).map((s) => (
                <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => setStatus(s)} className="h-8 text-xs">
                  {s === "ALL" ? "All" : s.replace("_", " ")}
                </Button>
              ))}
            </div>
            <div className="flex gap-1.5 flex-wrap">
              <span className="text-xs text-muted-foreground self-center mr-1">Priority:</span>
              {(["ALL", "HIGH", "MEDIUM", "LOW"] as const).map((p) => (
                <Button key={p} size="sm" variant={priority === p ? "default" : "outline"} onClick={() => setPriority(p)} className="h-8 text-xs">
                  {p === "ALL" ? "All" : p}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="text-left font-medium px-4 py-3">Issue</th>
                <th className="text-left font-medium px-4 py-3 hidden md:table-cell">Category</th>
                <th className="text-left font-medium px-4 py-3 hidden lg:table-cell">Location</th>
                <th className="text-left font-medium px-4 py-3">Priority</th>
                <th className="text-left font-medium px-4 py-3">Status</th>
                <th className="text-left font-medium px-4 py-3 hidden sm:table-cell">Date</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((i) => (
                <tr key={i.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 max-w-xs">
                    <Link to={`/authority/issues/${i.id}`} className="font-medium hover:text-primary line-clamp-1">{i.title}</Link>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{i.category}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground truncate max-w-[200px]">{i.location}</td>
                  <td className="px-4 py-3"><PriorityBadge priority={i.priority} /></td>
                  <td className="px-4 py-3"><StatusBadge status={i.status} /></td>
                  <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground text-xs">{formatDate(i.created_at)}</td>
                  <td className="px-4 py-3">
                    <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                      <Link to={`/authority/issues/${i.id}`}><ArrowUpRight className="h-4 w-4" /></Link>
                    </Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center text-muted-foreground py-12">No issues match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default AllIssues;
