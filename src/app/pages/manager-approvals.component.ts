import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { MockDataService } from "../services/mock-data.service";
import { ApprovalTask } from "../models/types";

@Component({
  selector: "app-manager-approvals",
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pt-20 pl-64 pb-8">
      <div class="max-w-6xl mx-auto px-6">
        <!-- Page Header -->
        <div class="mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">
            Pending Manager Approvals
          </h1>
          <p class="text-gray-600">
            Review and approve access requests from your team members
          </p>
        </div>

        <!-- Stats Section -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div class="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <p class="text-sm text-gray-600">Total Pending</p>
            <p class="text-3xl font-bold text-gray-900 mt-1">
              {{ pendingTasks.length }}
            </p>
          </div>
          <div class="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <p class="text-sm text-gray-600">Awaiting Action</p>
            <p class="text-3xl font-bold text-yellow-600 mt-1">
              {{ awaitingActionCount }}
            </p>
          </div>
          <div class="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <p class="text-sm text-gray-600">Recently Updated</p>
            <p class="text-3xl font-bold text-blue-600 mt-1">
              {{ recentlyUpdatedCount }}
            </p>
          </div>
        </div>

        <!-- Approvals List -->
        <div
          class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
        >
          <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 class="text-lg font-semibold text-gray-900">
              Access Requests Requiring Your Approval
            </h2>
          </div>

          <div
            *ngIf="pendingTasks.length === 0"
            class="p-8 text-center text-gray-500"
          >
            <div class="text-4xl mb-4">✅</div>
            <p class="text-lg font-semibold">All caught up!</p>
            <p class="text-sm mt-2">No pending approvals at this time</p>
          </div>

          <div *ngIf="pendingTasks.length > 0" class="divide-y divide-gray-200">
            <div
              *ngFor="let task of pendingTasks"
              class="p-6 hover:bg-gray-50 transition-colors"
            >
              <div class="flex items-start justify-between mb-4">
                <div class="flex-1">
                  <!-- Request Info -->
                  <div class="flex items-center gap-3 mb-3">
                    <span class="text-sm font-semibold text-gray-900">{{
                      task.requestId
                    }}</span>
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

                  <!-- Details Grid -->
                  <div
                    class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-3"
                  >
                    <div>
                      <p class="text-xs font-semibold text-gray-600 uppercase">
                        Requester
                      </p>
                      <p class="text-sm text-gray-900 mt-1">
                        {{ task.requesterName }}
                      </p>
                    </div>
                    <div>
                      <p class="text-xs font-semibold text-gray-600 uppercase">
                        Application
                      </p>
                      <p class="text-sm text-gray-900 mt-1 font-semibold">
                        {{ task.appName }}
                      </p>
                    </div>
                    <div>
                      <p class="text-xs font-semibold text-gray-600 uppercase">
                        Role Requested
                      </p>
                      <p class="text-sm text-gray-900 mt-1">{{ task.role }}</p>
                    </div>
                  </div>

                  <!-- Reason -->
                  <div class="mb-3">
                    <p class="text-xs font-semibold text-gray-600 uppercase">
                      Reason
                    </p>
                    <p class="text-sm text-gray-900 mt-1">{{ task.reason }}</p>
                  </div>

                  <!-- Metadata -->
                  <div
                    class="flex items-center gap-4 text-xs text-gray-600 pt-3 border-t border-gray-200"
                  >
                    <div>Submitted: {{ formatDate(task.submittedDate) }}</div>
                    <div>Subticket: {{ task.subticketId }}</div>
                  </div>
                </div>

                <!-- Action Button -->
                <div class="ml-4 flex-shrink-0">
                  <a
                    [routerLink]="'/approvals/manager/' + task.subticketId"
                    class="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm"
                  >
                    Review & Approve
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ManagerApprovalsComponent implements OnInit {
  pendingTasks: ApprovalTask[] = [];
  awaitingActionCount = 0;
  recentlyUpdatedCount = 0;

  constructor(
    private authService: AuthService,
    private mockDataService: MockDataService,
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    // Only show tasks with 'pending' status - after approve/reject/pushback, they should disappear
    this.pendingTasks = this.mockDataService
      .getApprovalTasksForRole("manager")
      .filter((t) => t.status === "pending");
    this.awaitingActionCount = this.pendingTasks.length;
    this.recentlyUpdatedCount = 0;
  }

  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  }
}
