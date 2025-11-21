import { Injectable } from "@angular/core";
import {
  AccessRequest,
  Application,
  ApprovalTask,
  User,
  Notification,
  ExceptionRule,
  AuditLog,
  UserRole,
  SubTicket,
} from "../models/types";

@Injectable({
  providedIn: "root",
})
export class MockDataService {
  private users: Record<string, User> = {
    "EMP-001": {
      id: "EMP-001",
      name: "John Smith",
      email: "john.smith@company.com",
      role: "requester",
      department: "Engineering",
    },
    "EMP-002": {
      id: "EMP-002",
      name: "Sarah Johnson",
      email: "sarah.johnson@company.com",
      role: "manager",
      department: "Engineering",
    },
    "EMP-003": {
      id: "EMP-003",
      name: "Mike Chen",
      email: "mike.chen@company.com",
      role: "app-owner",
      department: "Platform",
    },
    "EMP-004": {
      id: "EMP-004",
      name: "Lisa Anderson",
      email: "lisa.anderson@company.com",
      role: "admin",
      department: "Access Ops",
    },
  };

  private applications: Application[] = [
    {
      id: "APP-001",
      name: "Salesforce CRM",
      description: "Customer Relationship Management system",
      appOwnerId: "EMP-003",
      appOwnerName: "Mike Chen",
      sensitivity: "high",
      roles: [
        {
          id: "ROLE-001",
          name: "Viewer",
          description: "Read-only access",
          permissions: ["read"],
        },
        {
          id: "ROLE-002",
          name: "Editor",
          description: "Read and write access",
          permissions: ["read", "write"],
        },
        {
          id: "ROLE-003",
          name: "Administrator",
          description: "Full administrative access",
          permissions: ["read", "write", "delete", "admin"],
        },
      ],
    },
    {
      id: "APP-002",
      name: "Confluence Wiki",
      description: "Enterprise documentation and wiki platform",
      appOwnerId: "EMP-003",
      appOwnerName: "Mike Chen",
      sensitivity: "medium",
      roles: [
        {
          id: "ROLE-004",
          name: "Reader",
          description: "Read access",
          permissions: ["read"],
        },
        {
          id: "ROLE-005",
          name: "Contributor",
          description: "Can create and edit",
          permissions: ["read", "write"],
        },
        {
          id: "ROLE-006",
          name: "Admin",
          description: "Full control",
          permissions: ["read", "write", "admin"],
        },
      ],
    },
    {
      id: "APP-003",
      name: "AWS Console",
      description: "Cloud infrastructure and services",
      appOwnerId: "EMP-003",
      appOwnerName: "Mike Chen",
      sensitivity: "high",
      roles: [
        {
          id: "ROLE-007",
          name: "Viewer",
          description: "View-only access",
          permissions: ["read"],
        },
        {
          id: "ROLE-008",
          name: "Developer",
          description: "Development environment access",
          permissions: ["read", "write"],
        },
        {
          id: "ROLE-009",
          name: "Admin",
          description: "Full AWS access",
          permissions: ["read", "write", "delete", "admin"],
        },
      ],
    },
  ];

  private requests: AccessRequest[] = [
    {
      requestId: "REQ-001",
      requesterId: "EMP-001",
      requesterName: "John Smith",
      requesterEmail: "john.smith@company.com",
      reason: "Onboarding Project X - need access to customer data",
      exception: false,
      status: "Pending Manager Approval",
      applications: [
        {
          subticketId: "ST-101",
          appId: "APP-001",
          appName: "Salesforce CRM",
          role: "Editor",
          status: "Pending Manager Approval",
          requesterId: "EMP-001",
          requesterName: "John Smith",
          exceptionFlag: false,
          createdAt: "2025-02-01T10:30:00Z",
          updatedAt: "2025-02-01T10:30:00Z",
        },
        {
          subticketId: "ST-102",
          appId: "APP-002",
          appName: "Confluence Wiki",
          role: "Contributor",
          status: "Pending Manager Approval",
          requesterId: "EMP-001",
          requesterName: "John Smith",
          exceptionFlag: false,
          createdAt: "2025-02-01T10:30:00Z",
          updatedAt: "2025-02-01T10:30:00Z",
        },
      ],
      requestedOn: "2025-02-01",
      expiresOn: "2025-05-02",
      daysRemaining: 89,
      hasUnreadNotifications: true,
    },
    {
      requestId: "REQ-002",
      requesterId: "EMP-001",
      requesterName: "John Smith",
      requesterEmail: "john.smith@company.com",
      reason: "Production support - temporary access needed",
      exception: true,
      status: "Pending App Owner Approval",
      applications: [
        {
          subticketId: "ST-103",
          appId: "APP-003",
          appName: "AWS Console",
          role: "Admin",
          status: "Pending App Owner Approval",
          managerAction: "approved",
          requesterId: "EMP-001",
          requesterName: "John Smith",
          exceptionFlag: true,
          createdAt: "2025-02-02T14:15:00Z",
          updatedAt: "2025-02-02T14:15:00Z",
        },
      ],
      requestedOn: "2025-02-02",
      expiresOn: "2025-05-03",
      daysRemaining: 88,
      hasUnreadNotifications: false,
    },
    {
      requestId: "REQ-003",
      requesterId: "EMP-001",
      requesterName: "John Smith",
      requesterEmail: "john.smith@company.com",
      reason: "Long-term project access",
      exception: false,
      status: "Approved",
      applications: [
        {
          subticketId: "ST-104",
          appId: "APP-002",
          appName: "Confluence Wiki",
          role: "Reader",
          status: "Approved",
          managerAction: "approved",
          appOwnerAction: "approved",
          requesterId: "EMP-001",
          requesterName: "John Smith",
          exceptionFlag: false,
          createdAt: "2025-01-15T09:00:00Z",
          updatedAt: "2025-01-20T16:45:00Z",
        },
      ],
      requestedOn: "2025-01-15",
      expiresOn: "2025-04-15",
      daysRemaining: 63,
      hasUnreadNotifications: false,
    },
  ];

  private notifications: Notification[] = [
    {
      id: "NOT-001",
      type: "pushback",
      title: "Request Needs More Information",
      message:
        "Your access request REQ-001 needs more information. Please contact your manager.",
      requestId: "REQ-001",
      status: "action_required",
      createdAt: "2025-02-01T11:00:00Z",
      read: false,
    },
    {
      id: "NOT-002",
      type: "approval",
      title: "Access Request Approved",
      message:
        "Your access request REQ-003 has been approved and is now active.",
      requestId: "REQ-003",
      status: "completed",
      createdAt: "2025-01-20T17:00:00Z",
      read: true,
    },
    {
      id: "NOT-003",
      type: "reminder",
      title: "Access Expiring Soon",
      message:
        "Your access for Confluence Wiki will expire in 27 days. Click to renew.",
      requestId: "REQ-003",
      status: "pending",
      createdAt: "2025-02-03T08:00:00Z",
      read: false,
    },
  ];

  private approvalTasks: ApprovalTask[] = [
    {
      taskId: "TASK-001",
      requestId: "REQ-001",
      subticketId: "ST-101",
      taskType: "manager_approval",
      requesterId: "EMP-001",
      requesterName: "John Smith",
      appName: "Salesforce CRM",
      role: "Editor",
      reason: "Onboarding Project X - need access to customer data",
      exceptionFlag: false,
      submittedDate: "2025-02-01T10:30:00Z",
      status: "pending",
    },
    {
      taskId: "TASK-002",
      requestId: "REQ-002",
      subticketId: "ST-103",
      taskType: "app_owner_approval",
      requesterId: "EMP-001",
      requesterName: "John Smith",
      appName: "AWS Console",
      role: "Admin",
      reason: "Production support - temporary access needed",
      exceptionFlag: true,
      submittedDate: "2025-02-02T14:15:00Z",
      status: "pending",
    },
  ];

  private exceptionRules: ExceptionRule[] = [
    {
      ruleId: "RULE-001",
      priority: 1,
      field: "sensitivity_level",
      operator: "equals",
      value: "high",
      action: "require_additional_approval",
      createdAt: "2024-01-01T00:00:00Z",
      lastModified: "2024-06-15T10:00:00Z",
    },
    {
      ruleId: "RULE-002",
      priority: 2,
      field: "role",
      operator: "contains",
      value: "Admin",
      action: "require_additional_approval",
      createdAt: "2024-01-01T00:00:00Z",
      lastModified: "2024-08-20T14:30:00Z",
    },
  ];

  private auditLogs: AuditLog[] = [
    {
      logId: "LOG-001",
      timestamp: "2025-02-02T14:15:00Z",
      actor: "EMP-002",
      action: "REQUEST_CREATED",
      resourceType: "request",
      resourceId: "REQ-002",
      newValue: "Pending App Owner Approval",
      comments: "Exception request created for production support",
    },
    {
      logId: "LOG-002",
      timestamp: "2025-02-02T14:20:00Z",
      actor: "EMP-002",
      action: "MANAGER_APPROVED",
      resourceType: "subticket",
      resourceId: "ST-103",
      oldValue: "Pending Manager Approval",
      newValue: "Pending App Owner Approval",
      comments: "Approved - manager supports access request",
    },
  ];

  getCurrentUser(role: UserRole): User {
    const userMap: Record<UserRole, string> = {
      requester: "EMP-001",
      manager: "EMP-002",
      "app-owner": "EMP-003",
      admin: "EMP-004",
    };
    return this.users[userMap[role]];
  }

  getApplications(): Application[] {
    return this.applications;
  }

  getRequestsForRequester(requesterId: string): AccessRequest[] {
    return this.requests.filter((r) => r.requesterId === requesterId);
  }

  getAllRequests(): AccessRequest[] {
    return this.requests;
  }

  getRequestById(requestId: string): AccessRequest | undefined {
    return this.requests.find((r) => r.requestId === requestId);
  }

  getApprovalTasksForRole(role: UserRole): ApprovalTask[] {
    if (role === "manager") {
      return this.approvalTasks.filter(
        (t) => t.taskType === "manager_approval",
      );
    } else if (role === "app-owner") {
      return this.approvalTasks.filter(
        (t) => t.taskType === "app_owner_approval",
      );
    }
    return [];
  }

  getNotificationsForUser(userId: string): Notification[] {
    return this.notifications;
  }

  getExceptionRules(): ExceptionRule[] {
    return this.exceptionRules;
  }

  getAuditLogs(): AuditLog[] {
    return this.auditLogs;
  }

  getAuditLogsForRequest(requestId: string): AuditLog[] {
    return this.auditLogs.filter(
      (log) => log.resourceId === requestId || log.resourceId.startsWith(`ST-`),
    );
  }

  getAuditLogsForSubticket(subticketId: string): AuditLog[] {
    return this.auditLogs.filter((log) => log.resourceId === subticketId);
  }

  getRoleBasedStats(role: UserRole) {
    if (role === "requester") {
      const requests = this.getRequestsForRequester(
        this.getCurrentUser(role).id,
      );
      const pending = requests.filter(
        (r) =>
          r.status === "Pending Manager Approval" ||
          r.status === "Pending App Owner Approval",
      ).length;
      const approved = requests.filter((r) => r.status === "Approved").length;
      const rejected = requests.filter((r) => r.status === "Rejected").length;
      return { total: requests.length, pending, approved, rejected };
    } else if (role === "manager") {
      const tasks = this.getApprovalTasksForRole(role);
      return {
        total: tasks.length,
        pending: tasks.filter((t) => t.status === "pending").length,
      };
    } else if (role === "app-owner") {
      const tasks = this.getApprovalTasksForRole(role);
      return {
        total: tasks.length,
        pending: tasks.filter((t) => t.status === "pending").length,
      };
    } else if (role === "admin") {
      return {
        totalRequests: this.requests.length,
        totalUsers: Object.keys(this.users).length,
        totalApplications: this.applications.length,
        auditLogs: this.auditLogs.length,
      };
    }
    return {};
  }

  getApprovalTaskById(taskId: string): ApprovalTask | undefined {
    return this.approvalTasks.find((t) => t.taskId === taskId);
  }

  getApprovalTaskBySubticketId(subticketId: string): ApprovalTask | undefined {
    return this.approvalTasks.find((t) => t.subticketId === subticketId);
  }

  updateApprovalTaskStatus(
    taskId: string,
    status: "approve" | "reject" | "pushback",
    comments?: string,
  ): void {
    const task = this.getApprovalTaskById(taskId);
    if (!task) {
      return;
    }

    // Update task status
    if (status === "approve") {
      task.status = "approved";
    } else if (status === "reject") {
      task.status = "rejected";
    } else if (status === "pushback") {
      task.status = "pushback";
    }

    // Update related request and subticket
    const request = this.getRequestById(task.requestId);
    if (request) {
      const subticket = request.applications.find(
        (a) => a.subticketId === task.subticketId,
      );
      if (subticket) {
        if (status === "approve") {
          subticket.managerAction = "approved";

          // Check if app owner approval is needed
          const appData = this.applications.find(
            (a) => a.id === subticket.appId,
          );
          const needsAppOwnerApproval =
            subticket.exceptionFlag ||
            (appData && appData.sensitivity === "high");

          if (needsAppOwnerApproval) {
            subticket.status = "Pending App Owner Approval";
            request.status = "Pending App Owner Approval";

            // Create app owner approval task
            const appOwnerTaskId = `TASK-${String(this.approvalTasks.length + 1).padStart(3, "0")}`;
            const appOwnerTask: ApprovalTask = {
              taskId: appOwnerTaskId,
              requestId: task.requestId,
              subticketId: task.subticketId,
              taskType: "app_owner_approval",
              requesterId: task.requesterId,
              requesterName: task.requesterName,
              appName: task.appName,
              role: task.role,
              reason: task.reason,
              exceptionFlag: task.exceptionFlag,
              submittedDate: new Date().toISOString(),
              status: "pending",
            };
            this.approvalTasks.push(appOwnerTask);
          } else {
            subticket.status = "Approved";
            request.status = "Approved";
          }
        } else if (status === "reject") {
          subticket.managerAction = "rejected";
          subticket.status = "Rejected";
          request.status = "Rejected";
        } else if (status === "pushback") {
          subticket.managerComments = comments;
          subticket.status = "Pushback / Need More Info";
          request.status = "Pushback / Need More Info";
        }
        subticket.updatedAt = new Date().toISOString();
      }
    }

    // Create audit log entry
    this.auditLogs.push({
      logId: `LOG-${String(this.auditLogs.length + 1).padStart(3, "0")}`,
      timestamp: new Date().toISOString(),
      actor: "EMP-002", // Sarah Johnson (manager)
      action:
        status === "approve"
          ? "MANAGER_APPROVED"
          : status === "reject"
            ? "MANAGER_REJECTED"
            : "MANAGER_PUSHBACK",
      resourceType: "subticket",
      resourceId: task.subticketId,
      oldValue: "Pending Manager Approval",
      newValue:
        status === "approve"
          ? "Approved"
          : status === "reject"
            ? "Rejected"
            : "Pushback / Need More Info",
      comments: comments || undefined,
    });
  }

  resubmitRequest(requestId: string, additionalComments: string): void {
    const request = this.getRequestById(requestId);
    if (!request) {
      return;
    }

    // Update all subtickets back to pending manager approval
    for (const subticket of request.applications) {
      if (
        subticket.status === "Pushback / Need More Info" ||
        subticket.status === "Rejected"
      ) {
        subticket.status = "Pending Manager Approval";
        subticket.managerAction = undefined;
        subticket.appOwnerAction = undefined;
        subticket.updatedAt = new Date().toISOString();

        // Create a new manager approval task
        const managerTask: ApprovalTask = {
          taskId: `TASK-${String(this.approvalTasks.length + 1).padStart(3, "0")}`,
          requestId,
          subticketId: subticket.subticketId,
          taskType: "manager_approval",
          requesterId: request.requesterId,
          requesterName: request.requesterName,
          appName: subticket.appName,
          role: subticket.role,
          reason: request.reason,
          exceptionFlag: request.exception,
          submittedDate: new Date().toISOString(),
          status: "pending",
        };
        this.approvalTasks.push(managerTask);
      }
    }

    request.status = "Pending Manager Approval";
    request.hasUnreadNotifications = true;

    // Create audit log entry
    this.auditLogs.push({
      logId: `LOG-${String(this.auditLogs.length + 1).padStart(3, "0")}`,
      timestamp: new Date().toISOString(),
      actor: request.requesterId,
      action: "REQUEST_RESUBMITTED",
      resourceType: "request",
      resourceId: requestId,
      oldValue: "Pushback / Need More Info",
      newValue: "Pending Manager Approval",
      comments: additionalComments || undefined,
    });
  }

  cancelRequest(requestId: string, cancellationReason: string): void {
    const request = this.getRequestById(requestId);
    if (!request) {
      return;
    }

    // Update all subtickets to revoked
    for (const subticket of request.applications) {
      subticket.status = "Revoked";
      subticket.updatedAt = new Date().toISOString();

      // Remove any pending approval tasks for this subticket
      const taskIndex = this.approvalTasks.findIndex(
        (t) =>
          t.subticketId === subticket.subticketId && t.status === "pending",
      );
      if (taskIndex !== -1) {
        this.approvalTasks.splice(taskIndex, 1);
      }
    }

    request.status = "Revoked";

    // Create audit log entry
    this.auditLogs.push({
      logId: `LOG-${String(this.auditLogs.length + 1).padStart(3, "0")}`,
      timestamp: new Date().toISOString(),
      actor: request.requesterId,
      action: "REQUEST_CANCELLED",
      resourceType: "request",
      resourceId: requestId,
      newValue: "Revoked",
      comments: cancellationReason || undefined,
    });
  }

  createAccessRequest(requestData: {
    requesterId: string;
    reason: string;
    exception: boolean;
    requestedTill?: string;
    applications: Array<{ appId: string; roleId: string }>;
  }): AccessRequest {
    const requester = this.users[requestData.requesterId];
    const requestId = `REQ-${String(this.requests.length + 1).padStart(3, "0")}`;

    const expiryDate = requestData.requestedTill
      ? new Date(requestData.requestedTill)
      : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

    const today = new Date();
    const daysRemaining = Math.ceil(
      (expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
    );

    const subtickets: SubTicket[] = requestData.applications.map(
      (app, index) => {
        const appData = this.applications.find((a) => a.id === app.appId);
        const roleData = appData?.roles.find((r) => r.id === app.roleId);

        return {
          subticketId: `ST-${String(this.requests.length * 10 + index + 1).padStart(3, "0")}`,
          appId: app.appId,
          appName: appData?.name || "",
          role: roleData?.name || "",
          status: "Pending Manager Approval",
          requesterId: requestData.requesterId,
          requesterName: requester.name,
          exceptionFlag: requestData.exception,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      },
    );

    const accessRequest: AccessRequest = {
      requestId,
      requesterId: requestData.requesterId,
      requesterName: requester.name,
      requesterEmail: requester.email,
      reason: requestData.reason,
      exception: requestData.exception,
      status: "Pending Manager Approval",
      applications: subtickets,
      requestedOn: today.toISOString().split("T")[0],
      expiresOn: expiryDate.toISOString().split("T")[0],
      daysRemaining,
      hasUnreadNotifications: true,
    };

    this.requests.push(accessRequest);

    // Create manager approval tasks for all applications
    for (const subticket of subtickets) {
      const managerTaskId = `TASK-${String(this.approvalTasks.length + 1).padStart(3, "0")}`;
      const managerTask: ApprovalTask = {
        taskId: managerTaskId,
        requestId,
        subticketId: subticket.subticketId,
        taskType: "manager_approval",
        requesterId: requestData.requesterId,
        requesterName: requester.name,
        appName: subticket.appName,
        role: subticket.role,
        reason: requestData.reason,
        exceptionFlag: requestData.exception,
        submittedDate: new Date().toISOString(),
        status: "pending",
      };
      this.approvalTasks.push(managerTask);

      // Create app owner task if exception or high sensitivity
      const appData = this.applications.find((a) => a.id === subticket.appId);
      if (requestData.exception || appData?.sensitivity === "high") {
        const appOwnerTaskId = `TASK-${String(this.approvalTasks.length + 1).padStart(3, "0")}`;
        const appOwnerTask: ApprovalTask = {
          taskId: appOwnerTaskId,
          requestId,
          subticketId: subticket.subticketId,
          taskType: "app_owner_approval",
          requesterId: requestData.requesterId,
          requesterName: requester.name,
          appName: subticket.appName,
          role: subticket.role,
          reason: requestData.reason,
          exceptionFlag: requestData.exception,
          submittedDate: new Date().toISOString(),
          status: "pending",
        };
        this.approvalTasks.push(appOwnerTask);
      }
    }

    // Create audit log
    this.auditLogs.push({
      logId: `LOG-${String(this.auditLogs.length + 1).padStart(3, "0")}`,
      timestamp: new Date().toISOString(),
      actor: requestData.requesterId,
      action: "REQUEST_CREATED",
      resourceType: "request",
      resourceId: requestId,
      newValue: "Pending Manager Approval",
      comments: `Access request created by ${requester.name}`,
    });

    return accessRequest;
  }
}
