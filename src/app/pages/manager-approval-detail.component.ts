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
import { ApprovalTask, Application } from "../models/types";

interface ApprovalAction {
  type: "approve" | "reject" | "pushback";
  comments?: string;
}

@Component({
  selector: "app-manager-approval-detail",
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="pt-20 pl-64 pb-8">
      <div class="max-w-4xl mx-auto px-6">
        <!-- Back Button -->
        <div class="mb-6">
          <a
            routerLink="/approvals"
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
            Back to Approvals
          </a>
        </div>

        <!-- Success Message -->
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
              You will be redirected to the approvals list shortly.
            </p>
          </div>
        </div>

        <!-- Loading State -->
        <div
          *ngIf="!task"
          class="bg-white rounded-lg border border-gray-200 p-8 text-center"
        >
          <p class="text-gray-600">Loading approval details...</p>
        </div>

        <!-- Main Content -->
        <div *ngIf="task && !successMessage" class="space-y-6">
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
                    {{ task.requestId }}
                  </h1>
                  <div class="flex items-center gap-2 flex-wrap">
                    <span
                      class="text-xs font-semibold bg-yellow-100 text-yellow-800 px-2 py-1 rounded"
                    >
                      {{ task.status }}
                    </span>
                    <span
                      *ngIf="task.exceptionFlag"
                      class="text-xs font-semibold bg-red-100 text-red-800 px-2 py-1 rounded"
                    >
                      Exception
                    </span>
                  </div>
                </div>
                <div class="text-right">
                  <p class="text-xs font-semibold text-gray-600 uppercase mb-1">
                    Submitted
                  </p>
                  <p class="text-sm text-gray-900">
                    {{ formatDate(task.submittedDate) }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Details Section -->
            <div class="px-6 py-6">
              <!-- Primary Details Grid -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <!-- Requester -->
                <div>
                  <p class="text-xs font-semibold text-gray-600 uppercase mb-2">
                    Requester
                  </p>
                  <div class="flex items-center gap-3">
                    <div
                      class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-sm font-semibold text-blue-700"
                    >
                      {{ getInitials(task.requesterName) }}
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-gray-900">
                        {{ task.requesterName }}
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Application -->
                <div>
                  <p class="text-xs font-semibold text-gray-600 uppercase mb-2">
                    Application
                  </p>
                  <p class="text-sm font-semibold text-gray-900 mb-1">
                    {{ task.appName }}
                  </p>
                  <p
                    *ngIf="application"
                    [class]="
                      getApplicationSensitivityClass(application.sensitivity)
                    "
                    class="text-xs font-semibold px-2 py-1 rounded w-fit"
                  >
                    {{ application.sensitivity | titlecase }} Sensitivity
                  </p>
                </div>

                <!-- Role -->
                <div>
                  <p class="text-xs font-semibold text-gray-600 uppercase mb-2">
                    Role Requested
                  </p>
                  <p class="text-sm font-semibold text-gray-900">
                    {{ task.role }}
                  </p>
                </div>

                <!-- Subticket ID -->
                <div>
                  <p class="text-xs font-semibold text-gray-600 uppercase mb-2">
                    Subticket ID
                  </p>
                  <p class="text-sm font-mono text-gray-900">
                    {{ task.subticketId }}
                  </p>
                </div>
              </div>

              <!-- Reason Section -->
              <div class="pt-6 border-t border-gray-200">
                <p class="text-xs font-semibold text-gray-600 uppercase mb-2">
                  Reason for Request
                </p>
                <p class="text-sm text-gray-900 leading-relaxed">
                  {{ task.reason }}
                </p>
              </div>
            </div>
          </div>

          <!-- Action Card -->
          <div
            class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
          >
            <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 class="text-lg font-semibold text-gray-900">
                Manager Decision
              </h2>
            </div>

            <div class="p-6">
              <!-- Action Selection -->
              <div class="mb-6">
                <label class="text-sm font-semibold text-gray-900 mb-4 block"
                  >What would you like to do?</label
                >
                <div class="space-y-3">
                  <div class="flex items-center">
                    <input
                      type="radio"
                      id="approve"
                      value="approve"
                      [(ngModel)]="selectedAction"
                      class="w-4 h-4 text-green-600 cursor-pointer"
                    />
                    <label
                      for="approve"
                      class="ml-3 cursor-pointer flex items-center gap-2"
                    >
                      <span class="text-lg">✓</span>
                      <div>
                        <p class="text-sm font-semibold text-gray-900">
                          Approve
                        </p>
                        <p class="text-xs text-gray-600">
                          Grant access to this application
                        </p>
                      </div>
                    </label>
                  </div>

                  <div class="flex items-center">
                    <input
                      type="radio"
                      id="reject"
                      value="reject"
                      [(ngModel)]="selectedAction"
                      class="w-4 h-4 text-red-600 cursor-pointer"
                    />
                    <label
                      for="reject"
                      class="ml-3 cursor-pointer flex items-center gap-2"
                    >
                      <span class="text-lg">✗</span>
                      <div>
                        <p class="text-sm font-semibold text-gray-900">
                          Reject
                        </p>
                        <p class="text-xs text-gray-600">
                          Deny access to this application
                        </p>
                      </div>
                    </label>
                  </div>

                  <div class="flex items-center">
                    <input
                      type="radio"
                      id="pushback"
                      value="pushback"
                      [(ngModel)]="selectedAction"
                      class="w-4 h-4 text-orange-600 cursor-pointer"
                    />
                    <label
                      for="pushback"
                      class="ml-3 cursor-pointer flex items-center gap-2"
                    >
                      <span class="text-lg">⟲</span>
                      <div>
                        <p class="text-sm font-semibold text-gray-900">
                          Need More Information
                        </p>
                        <p class="text-xs text-gray-600">
                          Request additional details from the requester
                        </p>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              <!-- Comments Section (shown for pushback and reject) -->
              <div
                *ngIf="
                  selectedAction === 'pushback' || selectedAction === 'reject'
                "
                class="mb-6"
              >
                <label
                  for="comments"
                  class="text-sm font-semibold text-gray-900 mb-2 block"
                >
                  {{
                    selectedAction === "pushback"
                      ? "What additional information do you need?"
                      : "Why are you rejecting this request?"
                  }}
                </label>
                <textarea
                  id="comments"
                  [(ngModel)]="comments"
                  rows="4"
                  placeholder="Provide details here..."
                  class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-colors text-sm"
                ></textarea>
                <p class="text-xs text-gray-600 mt-2">
                  {{
                    selectedAction === "pushback"
                      ? "This will be visible to the requester"
                      : "This comment will be recorded in the audit log"
                  }}
                </p>
              </div>

              <!-- Action Buttons -->
              <div
                class="flex items-center justify-between pt-6 border-t border-gray-200"
              >
                <a
                  routerLink="/approvals"
                  class="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors font-semibold text-sm"
                >
                  Cancel
                </a>

                <button
                  (click)="submitAction()"
                  [disabled]="isSubmitting || !selectedAction"
                  [class.opacity-50]="isSubmitting || !selectedAction"
                  [class.cursor-not-allowed]="isSubmitting || !selectedAction"
                  [class]="getActionButtonClass()"
                  class="px-6 py-2 text-white rounded-lg hover:shadow-lg transition-all font-semibold text-sm disabled:hover:shadow-none"
                >
                  <span *ngIf="!isSubmitting">
                    {{
                      selectedAction === "approve"
                        ? "Approve"
                        : selectedAction === "reject"
                          ? "Reject"
                          : "Send Feedback"
                    }}
                  </span>
                  <span *ngIf="isSubmitting">Processing...</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ManagerApprovalDetailComponent implements OnInit {
  task: ApprovalTask | null = null;
  application: Application | null = null;
  selectedAction: "approve" | "reject" | "pushback" | "" = "";
  comments = "";
  isSubmitting = false;
  successMessage = "";

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private mockDataService: MockDataService,
  ) {}

  ngOnInit(): void {
    this.loadApprovalDetails();
  }

  private loadApprovalDetails(): void {
    const subticketId = this.route.snapshot.paramMap.get("id");
    if (!subticketId) {
      return;
    }

    // Get all manager approval tasks
    const tasks = this.mockDataService.getApprovalTasksForRole("manager");
    this.task = tasks.find((t) => t.subticketId === subticketId) || null;

    if (this.task) {
      // Get application details for sensitivity level
      const apps = this.mockDataService.getApplications();
      this.application =
        apps.find((a) => a.name === this.task!.appName) || null;
    }
  }

  submitAction(): void {
    if (!this.selectedAction || !this.task) {
      return;
    }

    this.isSubmitting = true;

    // Simulate API call delay
    setTimeout(() => {
      // Update the approval task status
      this.mockDataService.updateApprovalTaskStatus(
        this.task!.taskId,
        this.selectedAction as "approve" | "reject" | "pushback",
        this.comments,
      );

      // Set success message
      if (this.selectedAction === "approve") {
        this.successMessage = "✓ Request approved successfully";
      } else if (this.selectedAction === "reject") {
        this.successMessage = "✗ Request rejected successfully";
      } else {
        this.successMessage = "⟲ Feedback sent to requester";
      }

      // Redirect after 2 seconds
      setTimeout(() => {
        this.router.navigate(["/approvals"]);
      }, 2000);
    }, 500);
  }

  getInitials(name: string): string {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }

  getApplicationSensitivityClass(sensitivity: string): string {
    const classes: Record<string, string> = {
      high: "bg-red-100 text-red-800",
      medium: "bg-yellow-100 text-yellow-800",
      low: "bg-green-100 text-green-800",
    };
    return classes[sensitivity] || "bg-gray-100 text-gray-800";
  }

  getActionButtonClass(): string {
    const baseClass = "transition-colors";
    if (this.selectedAction === "approve") {
      return `${baseClass} bg-green-600 hover:bg-green-700`;
    } else if (this.selectedAction === "reject") {
      return `${baseClass} bg-red-600 hover:bg-red-700`;
    } else if (this.selectedAction === "pushback") {
      return `${baseClass} bg-orange-600 hover:bg-orange-700`;
    }
    return `${baseClass} bg-gray-400`;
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
