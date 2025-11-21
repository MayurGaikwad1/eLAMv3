import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from "@angular/forms";
import { Router, ActivatedRoute, RouterLink } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { MockDataService } from "../services/mock-data.service";
import { AccessRequest, AuditLog } from "../models/types";

interface TimelineEvent {
  timestamp: string;
  action: string;
  actor: string;
  description: string;
  comments?: string;
  icon: string;
  color: string;
}

@Component({
  selector: "app-access-request-detail",
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="pt-20 pl-64 pb-8">
      <div class="max-w-5xl mx-auto px-6">
        <!-- Back Button -->
        <div class="mb-6">
          <a
            routerLink="/requests"
            class="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold"
          >
            <svg
              class="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to My Requests
          </a>
        </div>

        <!-- Success/Error Messages -->
        <div
          *ngIf="successMessage"
          class="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3"
        >
          <svg
            class="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M5 13l4 4L19 7"
            />
          </svg>
          <div>
            <p class="font-semibold text-green-800">{{ successMessage }}</p>
            <p class="text-sm text-green-700 mt-1">
              You will be redirected to your requests shortly.
            </p>
          </div>
        </div>

        <div
          *ngIf="!request"
          class="bg-white rounded-lg border border-gray-200 p-8 text-center"
        >
          <p class="text-gray-600">Loading request details...</p>
        </div>

        <!-- Request Details -->
        <div *ngIf="request && !successMessage" class="space-y-6">
          <!-- Header Card -->
          <div
            class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
          >
            <div
              class="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50"
            >
              <div class="flex items-start justify-between">
                <div>
                  <h1 class="text-2xl font-bold text-gray-900 mb-2">
                    {{ request.requestId }}
                  </h1>
                  <div class="flex items-center gap-2 flex-wrap">
                    <span
                      [class]="getStatusBadgeClass(request.status)"
                      class="text-xs px-3 py-1 rounded-full font-semibold"
                    >
                      {{ request.status }}
                    </span>
                    <span
                      *ngIf="request.exception"
                      class="text-xs font-semibold bg-red-100 text-red-800 px-3 py-1 rounded-full"
                    >
                      Exception
                    </span>
                  </div>
                </div>
                <div class="text-right">
                  <p class="text-xs font-semibold text-gray-600 uppercase mb-1">
                    Requested On
                  </p>
                  <p class="text-sm text-gray-900">
                    {{ formatDate(request.requestedOn) }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Request Details Grid -->
            <div class="px-6 py-6">
              <!-- Dates -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <p class="text-xs font-semibold text-gray-600 uppercase mb-2">
                    Requested On
                  </p>
                  <p class="text-sm text-gray-900">
                    {{ formatDate(request.requestedOn) }}
                  </p>
                </div>
                <div>
                  <p class="text-xs font-semibold text-gray-600 uppercase mb-2">
                    Expires On
                  </p>
                  <p class="text-sm text-gray-900">
                    {{ formatDate(request.expiresOn) }}
                  </p>
                </div>
              </div>

              <!-- Reason -->
              <div class="pt-6 border-t border-gray-200">
                <p class="text-xs font-semibold text-gray-600 uppercase mb-2">
                  Reason for Request
                </p>
                <p class="text-sm text-gray-900 leading-relaxed">
                  {{ request.reason }}
                </p>
              </div>
            </div>
          </div>

          <!-- Applications/Sub-tickets -->
          <div
            class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
          >
            <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 class="text-lg font-semibold text-gray-900">
                Applications ({{ request.applications.length }})
              </h2>
            </div>
            <div class="divide-y divide-gray-200">
              <div
                *ngFor="let app of request.applications"
                class="p-6 hover:bg-gray-50 transition-colors"
              >
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <div class="flex items-center gap-3 mb-3">
                      <span
                        class="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded"
                      >
                        {{ app.subticketId }}
                      </span>
                      <span
                        [class]="getStatusBadgeClass(app.status)"
                        class="text-xs px-3 py-1 rounded-full font-semibold"
                      >
                        {{ app.status }}
                      </span>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p
                          class="text-xs font-semibold text-gray-600 uppercase"
                        >
                          Application
                        </p>
                        <p class="text-sm text-gray-900 mt-1 font-semibold">
                          {{ app.appName }}
                        </p>
                      </div>
                      <div>
                        <p
                          class="text-xs font-semibold text-gray-600 uppercase"
                        >
                          Role
                        </p>
                        <p class="text-sm text-gray-900 mt-1">{{ app.role }}</p>
                      </div>
                      <div>
                        <p
                          class="text-xs font-semibold text-gray-600 uppercase"
                        >
                          Manager Approval
                        </p>
                        <div class="mt-1">
                          <span
                            *ngIf="!app.managerAction"
                            class="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 font-semibold"
                          >
                            Pending
                          </span>
                          <span
                            *ngIf="app.managerAction === 'approved'"
                            class="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800 font-semibold"
                          >
                            ✓ Approved
                          </span>
                          <span
                            *ngIf="app.managerAction === 'rejected'"
                            class="text-xs px-2 py-1 rounded-full bg-red-100 text-red-800 font-semibold"
                          >
                            ✗ Rejected
                          </span>
                        </div>
                      </div>
                    </div>

                    <!-- Manager Comments (shown if pushback or rejected) -->
                    <div
                      *ngIf="app.managerComments"
                      class="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg"
                    >
                      <p
                        class="text-xs font-semibold text-orange-700 uppercase mb-1"
                      >
                        Manager Feedback
                      </p>
                      <p class="text-sm text-orange-900">
                        {{ app.managerComments }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Timeline Section -->
          <div
            class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
          >
            <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 class="text-lg font-semibold text-gray-900">
                Approval History
              </h2>
            </div>
            <div class="p-6">
              <div
                *ngIf="timeline.length === 0"
                class="text-center py-8 text-gray-500"
              >
                <p>No history available</p>
              </div>

              <div *ngIf="timeline.length > 0" class="space-y-4">
                <div *ngFor="let event of timeline" class="flex gap-4">
                  <!-- Timeline Line and Icon -->
                  <div class="flex flex-col items-center">
                    <div
                      [class]="
                        event.color +
                        ' w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold'
                      "
                    >
                      {{ event.icon }}
                    </div>
                  </div>

                  <!-- Event Details -->
                  <div class="flex-1 pt-1">
                    <p class="text-sm font-semibold text-gray-900">
                      {{ event.description }}
                    </p>
                    <p class="text-xs text-gray-600 mt-1">
                      {{ formatDate(event.timestamp) }}
                    </p>
                    <p
                      *ngIf="event.comments"
                      class="text-sm text-gray-700 mt-2 p-2 bg-gray-50 rounded border border-gray-200"
                    >
                      "{{ event.comments }}"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Resubmit Form (shown only for pushback status) -->
          <div
            *ngIf="request.status === 'Pushback / Need More Info'"
            class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
          >
            <div class="px-6 py-4 border-b border-gray-200 bg-yellow-50">
              <h2
                class="text-lg font-semibold text-gray-900 flex items-center gap-2"
              >
                <span class="text-xl">⟲</span>
                Resubmit Your Request
              </h2>
              <p class="text-sm text-gray-600 mt-1">
                Manager requested additional information. Please provide more
                details below and resubmit.
              </p>
            </div>

            <div class="p-6">
              <div class="mb-6">
                <label
                  for="additionalInfo"
                  class="block text-sm font-semibold text-gray-900 mb-2"
                >
                  Additional Information / Response
                </label>
                <textarea
                  id="additionalInfo"
                  [(ngModel)]="additionalComments"
                  rows="4"
                  placeholder="Provide the additional information requested by your manager..."
                  class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-colors text-sm"
                ></textarea>
                <p class="text-xs text-gray-600 mt-2">
                  Your response will be visible to the manager when you resubmit
                  the request.
                </p>
              </div>

              <!-- Action Buttons -->
              <div
                class="flex items-center justify-between pt-4 border-t border-gray-200"
              >
                <button
                  (click)="showCancelConfirm = true"
                  class="px-6 py-2 text-red-700 border border-red-300 rounded-lg hover:bg-red-50 transition-colors font-semibold text-sm"
                >
                  Withdraw Request
                </button>
                <button
                  (click)="resubmitRequest()"
                  [disabled]="isSubmitting || !additionalComments.trim()"
                  [class.opacity-50]="
                    isSubmitting || !additionalComments.trim()
                  "
                  [class.cursor-not-allowed]="
                    isSubmitting || !additionalComments.trim()
                  "
                  class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:hover:bg-blue-600 transition-colors font-semibold text-sm"
                >
                  <span *ngIf="!isSubmitting">Resubmit Request</span>
                  <span *ngIf="isSubmitting">Processing...</span>
                </button>
              </div>
            </div>
          </div>

          <!-- For Rejected Status -->
          <div
            *ngIf="request.status === 'Rejected'"
            class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
          >
            <div class="px-6 py-4 border-b border-gray-200 bg-red-50">
              <h2
                class="text-lg font-semibold text-gray-900 flex items-center gap-2"
              >
                <span class="text-xl">✗</span>
                Request Rejected
              </h2>
            </div>

            <div class="p-6">
              <p class="text-gray-700 mb-6">
                Your request has been rejected by your manager. You can create a
                new request if you'd like to apply again.
              </p>
              <div class="flex items-center justify-between">
                <a
                  routerLink="/request/create"
                  class="px-6 py-2 text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors font-semibold text-sm"
                >
                  Create New Request
                </a>
              </div>
            </div>
          </div>

          <!-- For Approved Status -->
          <div
            *ngIf="request.status === 'Approved'"
            class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
          >
            <div class="px-6 py-4 border-b border-gray-200 bg-green-50">
              <h2
                class="text-lg font-semibold text-gray-900 flex items-center gap-2"
              >
                <span class="text-xl">✓</span>
                Request Approved
              </h2>
            </div>

            <div class="p-6">
              <p class="text-gray-700 mb-4">
                Your access request has been approved and your access is now
                active.
              </p>
              <p class="text-sm text-gray-600 mb-6">
                Your access is valid until {{ formatDate(request.expiresOn) }}.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Cancel Confirmation Modal -->
      <div
        *ngIf="showCancelConfirm"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      >
        <div class="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full mx-4">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">
            Withdraw Request?
          </h3>
          <p class="text-gray-600 mb-6">
            Are you sure you want to withdraw this request? This action cannot
            be undone.
          </p>
          <div class="flex items-center justify-end gap-3">
            <button
              (click)="showCancelConfirm = false"
              class="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-semibold text-sm"
            >
              Keep Request
            </button>
            <button
              (click)="cancelRequest()"
              [disabled]="isSubmitting"
              class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold text-sm"
            >
              <span *ngIf="!isSubmitting">Withdraw</span>
              <span *ngIf="isSubmitting">Processing...</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AccessRequestDetailComponent implements OnInit {
  request: AccessRequest | undefined = undefined;
  timeline: TimelineEvent[] = [];
  additionalComments = "";
  isSubmitting = false;
  successMessage = "";
  showCancelConfirm = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private mockDataService: MockDataService,
  ) {}

  ngOnInit(): void {
    this.loadRequestDetails();
  }

  private loadRequestDetails(): void {
    const requestId = this.route.snapshot.paramMap.get("id");
    if (!requestId) {
      return;
    }

    this.request = this.mockDataService.getRequestById(requestId);
    if (this.request) {
      this.buildTimeline();
    }
  }

  private buildTimeline(): void {
    if (!this.request || !this.request.requestId) {
      return;
    }

    const auditLogs = this.mockDataService.getAuditLogsForRequest(
      this.request.requestId,
    );
    this.timeline = auditLogs.map((log) =>
      this.mapAuditLogToTimelineEvent(log),
    );
  }

  private mapAuditLogToTimelineEvent(log: AuditLog): TimelineEvent {
    let description = "";
    let icon = "📋";
    let color = "bg-blue-600";

    switch (log.action) {
      case "REQUEST_CREATED":
        description = "Request created";
        icon = "📝";
        color = "bg-blue-600";
        break;
      case "MANAGER_APPROVED":
        description = "Manager approved";
        icon = "✓";
        color = "bg-green-600";
        break;
      case "MANAGER_REJECTED":
        description = "Manager rejected";
        icon = "✗";
        color = "bg-red-600";
        break;
      case "MANAGER_PUSHBACK":
        description = "Manager requested more information";
        icon = "⟲";
        color = "bg-orange-600";
        break;
      case "REQUEST_RESUBMITTED":
        description = "Request resubmitted";
        icon = "↻";
        color = "bg-blue-600";
        break;
      case "REQUEST_CANCELLED":
        description = "Request withdrawn";
        icon = "⊗";
        color = "bg-red-600";
        break;
      default:
        description = log.action;
        icon = "📋";
        color = "bg-gray-600";
    }

    return {
      timestamp: log.timestamp,
      action: log.action,
      actor: log.actor,
      description,
      comments: log.comments,
      icon,
      color,
    };
  }

  resubmitRequest(): void {
    if (!this.request || !this.additionalComments.trim()) {
      return;
    }

    this.isSubmitting = true;

    setTimeout(() => {
      this.mockDataService.resubmitRequest(
        this.request!.requestId,
        this.additionalComments,
      );
      this.successMessage = "↻ Request resubmitted successfully";

      setTimeout(() => {
        this.router.navigate(["/requests"]);
      }, 2000);
    }, 500);
  }

  cancelRequest(): void {
    if (!this.request) {
      return;
    }

    this.isSubmitting = true;

    setTimeout(() => {
      this.mockDataService.cancelRequest(
        this.request!.requestId,
        "User withdrew the request",
      );
      this.successMessage = "⊗ Request withdrawn successfully";
      this.showCancelConfirm = false;

      setTimeout(() => {
        this.router.navigate(["/requests"]);
      }, 2000);
    }, 500);
  }

  getStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      "Pending Manager Approval": "bg-yellow-100 text-yellow-800",
      "Pending App Owner Approval": "bg-blue-100 text-blue-800",
      Approved: "bg-green-100 text-green-800",
      Rejected: "bg-red-100 text-red-800",
      "Pushback / Need More Info": "bg-orange-100 text-orange-800",
      Revoked: "bg-red-100 text-red-800",
    };
    return classes[status] || "bg-gray-100 text-gray-800";
  }

  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateString;
    }
  }
}
