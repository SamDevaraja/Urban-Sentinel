// 🔌 Single source of truth for mock data.
// When wiring Supabase, replace each export with a fetcher.

import type {
  Profile, CivicIssue, IssueImage, IssueHistory,
  Notification, Alert, EnvironmentCurrent, Scheme,
} from "./types";

export const mockProfiles: Profile[] = [
  { id: "u1", full_name: "Aarav Sharma", email: "citizen@example.com", role: "CITIZEN" },
  { id: "u2", full_name: "Priya Verma", email: "priya@sentinel.com", role: "CITIZEN" },
  { id: "a1", full_name: "Inspector Rao", email: "authority@civiclens.gov", role: "AUTHORITY" },
];

const img = (seed: string) =>
  `https://images.unsplash.com/photo-${seed}?auto=format&fit=crop&w=800&q=70`;

export const mockIssues: CivicIssue[] = [
  {
    id: "i1", user_id: "u1",
    title: "Large pothole near MG Road junction",
    description: "Deep pothole causing two-wheeler accidents during evening hours. Needs urgent patching.",
    category: "Roads",
    status: "IN_PROGRESS",
    location: "MG Road, Sector 14",
    latitude: 28.6139, longitude: 77.2090,
    image_url: img("1545158535-c3f7168c28b6"),
    created_at: "2025-04-18T09:12:00Z",
    updated_at: "2025-04-22T11:30:00Z",
    priority: "HIGH",
  },
  {
    id: "i2", user_id: "u1",
    title: "Streetlight not working",
    description: "Entire lane dark for the past 5 nights. Safety concern for women and elderly.",
    category: "Electricity",
    status: "REPORTED",
    location: "Park Lane, Sector 22",
    latitude: 28.6219, longitude: 77.2100,
    image_url: img("1519302959554-a75be0afc82a"),
    created_at: "2025-04-23T20:45:00Z",
    updated_at: "2025-04-23T20:45:00Z",
    priority: "MEDIUM",
  },
  {
    id: "i3", user_id: "u2",
    title: "Garbage not collected for a week",
    description: "Overflowing bins attracting stray animals and creating bad odour.",
    category: "Sanitation",
    status: "RESOLVED",
    location: "Green Park, Block C",
    latitude: 28.5560, longitude: 77.2000,
    image_url: img("1532996122724-e3c354a0b15b"),
    created_at: "2025-04-10T07:30:00Z",
    updated_at: "2025-04-19T15:00:00Z",
    priority: "HIGH",
  },
  {
    id: "i4", user_id: "u2",
    title: "Water leakage from main pipe",
    description: "Continuous leakage wasting water and damaging the road surface.",
    category: "Water Supply",
    status: "IN_PROGRESS",
    location: "Lake View Road",
    latitude: 28.6000, longitude: 77.2500,
    image_url: img("1581094271901-8022df4466f9"),
    created_at: "2025-04-20T10:00:00Z",
    updated_at: "2025-04-21T09:00:00Z",
    priority: "MEDIUM",
  },
  {
    id: "i5", user_id: "u1",
    title: "Stray dogs near school",
    description: "Pack of dogs frightening children outside the primary school gate.",
    category: "Public Safety",
    status: "REPORTED",
    location: "St. Mary's School Road",
    latitude: 28.6100, longitude: 77.2300,
    image_url: img("1558788353-f76d92427f16"),
    created_at: "2025-04-24T08:00:00Z",
    updated_at: "2025-04-24T08:00:00Z",
    priority: "LOW",
  },
  {
    id: "i6", user_id: "u2",
    title: "Tree fallen blocking road",
    description: "Old neem tree fell after last night's storm. Traffic completely blocked.",
    category: "Roads",
    status: "RESOLVED",
    location: "Civil Lines",
    latitude: 28.6800, longitude: 77.2200,
    image_url: img("1448375240586-882707db888b"),
    created_at: "2025-04-15T06:00:00Z",
    updated_at: "2025-04-15T18:00:00Z",
    priority: "HIGH",
  },
];

export const mockIssueImages: IssueImage[] = [
  { id: "im1", issue_id: "i1", image_url: img("1545158535-c3f7168c28b6"), created_at: "2025-04-18T09:12:00Z" },
  { id: "im2", issue_id: "i1", image_url: img("1597007030739-6d2e7172ee6c"), created_at: "2025-04-18T09:13:00Z" },
  { id: "im3", issue_id: "i3", image_url: img("1532996122724-e3c354a0b15b"), created_at: "2025-04-10T07:30:00Z" },
];

export const mockIssueHistory: IssueHistory[] = [
  { id: "h1", issue_id: "i1", status: "REPORTED", remark: "Issue submitted by citizen.", updated_by: "Aarav Sharma", created_at: "2025-04-18T09:12:00Z" },
  { id: "h2", issue_id: "i1", status: "IN_PROGRESS", remark: "Forwarded to road maintenance team. Inspection scheduled.", updated_by: "Inspector Rao", created_at: "2025-04-20T10:00:00Z" },
  { id: "h3", issue_id: "i1", status: "IN_PROGRESS", remark: "Materials procured, work begins tomorrow.", updated_by: "Inspector Rao", created_at: "2025-04-22T11:30:00Z" },
  { id: "h4", issue_id: "i3", status: "REPORTED", remark: "Issue submitted by citizen.", updated_by: "Priya Verma", created_at: "2025-04-10T07:30:00Z" },
  { id: "h5", issue_id: "i3", status: "IN_PROGRESS", remark: "Sanitation team dispatched.", updated_by: "Inspector Rao", created_at: "2025-04-12T09:00:00Z" },
  { id: "h6", issue_id: "i3", status: "RESOLVED", remark: "Garbage cleared, daily pickup restored.", updated_by: "Inspector Rao", created_at: "2025-04-19T15:00:00Z" },
  { id: "h7", issue_id: "i2", status: "REPORTED", remark: "Issue submitted by citizen.", updated_by: "Aarav Sharma", created_at: "2025-04-23T20:45:00Z" },
];

export const mockNotifications: Notification[] = [
  { id: "n1", user_id: "u1", issue_id: "i1", title: "Status updated", message: "Your pothole report is now In Progress.", is_read: false, created_at: "2025-04-22T11:30:00Z" },
  { id: "n2", user_id: "u1", issue_id: "i2", title: "Report received", message: "We've received your streetlight report.", is_read: false, created_at: "2025-04-23T20:46:00Z" },
  { id: "n3", user_id: "u1", issue_id: null, title: "Air quality alert", message: "AQI in your area has reached 'Poor' levels.", is_read: true, created_at: "2025-04-24T07:00:00Z" },
  { id: "n4", user_id: "u1", issue_id: "i6", title: "Issue resolved", message: "Tree clearance has been marked resolved.", is_read: true, created_at: "2025-04-15T18:00:00Z" },
];

export const mockAlerts: Alert[] = [
  { id: "al1", title: "Heavy rainfall warning", severity: "HIGH", description: "Met department predicts 80mm rainfall over next 24 hours. Avoid low-lying areas.", created_at: "2025-04-24T06:00:00Z" },
  { id: "al2", title: "Air quality: Poor", severity: "MEDIUM", description: "AQI crossed 180. Sensitive groups should limit outdoor activity.", created_at: "2025-04-24T07:00:00Z" },
  { id: "al3", title: "Scheduled water cut", severity: "LOW", description: "Water supply suspended in Sector 22 from 10 AM to 2 PM tomorrow for maintenance.", created_at: "2025-04-23T18:00:00Z" },
  { id: "al4", title: "Dengue outbreak watch", severity: "CRITICAL", description: "Cases rising in eastern wards. Eliminate stagnant water; report fever symptoms early.", created_at: "2025-04-22T12:00:00Z" },
];

export const mockEnvironment: EnvironmentCurrent = {
  id: "env1",
  air_quality_index: 168,
  temperature: 34,
  humidity: 62,
  wind_speed: 12,
  uv_index: 8,
  distance: 0,
  status: "Poor",
  created_at: "2025-04-24T08:00:00Z",
};

export const mockSchemes: Scheme[] = [
  { id: "s1", title: "Smart City Mission", description: "Develop area-based smart infrastructure with citizen-centric services.", eligibility: "All urban residents", link: "https://smartcities.gov.in" },
  { id: "s2", title: "Swachh Bharat — Urban", description: "Funding & support for sanitation, waste management, and public toilet projects.", eligibility: "Urban local bodies & resident welfare associations", link: "https://swachhbharaturban.gov.in" },
  { id: "s3", title: "PMAY — Housing for All", description: "Affordable housing subsidy for economically weaker sections in urban areas.", eligibility: "Annual income < ₹18 lakh, no pucca house owned", link: "https://pmaymis.gov.in" },
  { id: "s4", title: "AMRUT 2.0", description: "Universal coverage of water supply and sewerage in all statutory towns.", eligibility: "Residents of statutory towns", link: "https://amrut.gov.in" },
  { id: "s5", title: "DAY-NULM Livelihoods", description: "Skill training and self-employment support for urban poor.", eligibility: "Urban poor households", link: "https://nulm.gov.in" },
];

export const issueCategories = [
  "Roads", "Electricity", "Sanitation", "Water Supply",
  "Public Safety", "Drainage", "Parks", "Street Furniture", "Other",
];
