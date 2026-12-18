export type Lang = "en" | "ur";

export interface Organization {
  id: string;
  name: string;
  industry: string;
  city: string;
  plan: string;
  founded: number;
  leavePolicyDays: number;
  story: string;
}

export type Presence = "In office" | "WFH" | "On leave" | "Off today";

export interface Employee {
  id: string;
  orgId: string;
  name: string;
  title: string;
  department: string;
  email: string;
  location: string;
  role: RoleName;
  status: "Active" | "On leave" | "Probation";
  joined: string;
  manager: string;
  attendance: number;
  leaveBalance: number;
  birthday: string; // MM-DD
  pronouns?: string;
  presence: Presence;
  presenceNote: string;
  note?: string;
  archived?: boolean;
}

export type RoleName = "Owner" | "Admin" | "HR Manager" | "Team Lead" | "Employee";

export interface LeaveRequest {
  id: string;
  orgId: string;
  employeeId: string;
  type: "Annual" | "Sick" | "Casual" | "Unpaid";
  from: string;
  to: string;
  days: number; // working days
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  requestedOn: string;
  decisionComment?: string;
  decidedBy?: string;
}

export interface AppNotification { id: string; orgId: string; text: string; when: string; read: boolean; }
export interface ChangeLogEntry { id: string; orgId: string; text: string; when: string; }

export type PermissionKey =
  | "viewEmployees" | "editEmployees" | "approveLeave" | "manageRoles"
  | "viewReports" | "manageBilling" | "inviteMembers" | "exportData";

export type PermissionMatrix = Record<RoleName, Record<PermissionKey, boolean>>;
