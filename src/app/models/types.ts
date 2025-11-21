export type UserRole = "requester" | "manager" | "app-owner" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  managerId?: string;
}

export interface Application {
  id: string;
  name: string;
  description: string;
  appOwnerId: string;
  appOwnerName: string;
  roles: ApplicationRole[];
  sensitivity: "low" | "medium" | "high";
}

export interface ApplicationRole {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

export interface SubTicket {
  subticketId: string;
  appId: string;
  appName: string;
  role: string;
  status: SubTicketStatus;
  managerAction?: "approved" | "rejected" | "pending";
  appOwnerAction?: "approved" | "rejected" | "pending";
  managerComments?: string;
  appOwnerComments?: string;
  requesterId: string;
  requesterName: string;
  exceptionFlag: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SubTicketStatus =
  | "Draft"
  | "Submitted"
  | "Pending Manager Approval"
  | "Pending App Owner Approval"
  | "Approved"
  | "Rejected"
  | "Pushback / Need More Info"
  | "Revoked";

export interface AccessRequest {
  requestId: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  reason: string;
  exception: boolean;
  status: SubTicketStatus;
  applications: SubTicket[];
  requestedOn: string;
  expiresOn: string;
  daysRemaining: number;
  hasUnreadNotifications: boolean;
  managerComments?: string;
  appOwnerComments?: string;
}

export interface Notification {
  id: string;
  type:
    | "approval"
    | "rejection"
    | "pushback"
    | "reminder"
    | "expiration"
    | "revocation";
  title: string;
  message: string;
  requestId?: string;
  subticketId?: string;
  status: "pending" | "action_required" | "completed";
  createdAt: string;
  read: boolean;
}

export interface ApprovalTask {
  taskId: string;
  requestId: string;
  subticketId: string;
  taskType: "manager_approval" | "app_owner_approval";
  requesterId: string;
  requesterName: string;
  appName: string;
  role: string;
  reason: string;
  exceptionFlag: boolean;
  submittedDate: string;
  status: "pending" | "approved" | "rejected" | "pushback";
}

export interface ExceptionRule {
  ruleId: string;
  priority: number;
  field: string;
  operator: string;
  value: string;
  action: "route_to_app_owner" | "require_additional_approval";
  createdAt: string;
  lastModified: string;
}

export interface AuditLog {
  logId: string;
  timestamp: string;
  actor: string;
  action: string;
  resourceType: "request" | "subticket";
  resourceId: string;
  oldValue?: string;
  newValue: string;
  comments?: string;
}

export interface ReminderSchedule {
  requestId: string;
  day61: boolean;
  day71: boolean;
  day81: boolean;
  day86_89: boolean;
  day90Revoke: boolean;
  createdAt: string;
}
