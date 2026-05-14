// Centralized types — mirror future Supabase schema

export type Role = "CITIZEN" | "AUTHORITY";

export type IssueStatus = "REPORTED" | "IN_PROGRESS" | "RESOLVED";
export type IssuePriority = "HIGH" | "MEDIUM" | "LOW";
export type AlertSeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  avatar_url?: string;
}

export interface CivicIssue {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: string;
  status: IssueStatus;
  location: string;
  latitude: number;
  longitude: number;
  image_url: string;
  created_at: string;
  updated_at: string;
  priority: IssuePriority;
}

export interface IssueImage {
  id: string;
  issue_id: string;
  image_url: string;
  created_at: string;
}

export interface IssueHistory {
  id: string;
  issue_id: string;
  status: IssueStatus;
  remark: string;
  updated_by: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  issue_id: string | null;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Alert {
  id: string;
  title: string;
  severity: AlertSeverity;
  description: string;
  created_at: string;
}

export interface EnvironmentCurrent {
  id: string;
  air_quality_index: number;
  temperature: number;
  humidity: number;
  wind_speed: number;
  uv_index: number;
  distance: number;
  status: string;
  created_at: string;
}

export interface Scheme {
  id: string;
  title: string;
  description: string;
  eligibility: string;
  link: string;
}
