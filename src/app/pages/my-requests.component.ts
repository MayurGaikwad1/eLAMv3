import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { MockDataService } from "../services/mock-data.service";
import { AccessRequest, SubTicket } from "../models/types";

interface ExpandedState {
  [requestId: string]: boolean;
}

@Component({
  selector: "app-my-requests",
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pt-20 pl-64 pb-8">
      <div class="max-w-5xl mx-auto px-6">
        <!-- Page Header -->
        <div class="mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">
            My Access Requests
          </h1>
          <p class="text-gray-600">
            View all your access requests and track sub-ticket approvals
          </p>
        </div>

        <!-- CTA Section -->
        <div
          class="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white shadow-lg mb-8"
        >
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-xl font-semibold mb-1">Need more access?</h2>
              <p class="text-blue-100">
                Create a new access request for applications you need
              </p>
            </div>
            <a
              routerLink="/request/create"
              class="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap"
            >
              Create Request
            </a>
          </div>
        </div>

        <!-- Requests List -->
        <div class="space-y-4">
          <div
            *ngIf="requests.length === 0"
            class="bg-white rounded-lg border border-gray-200 p-8 text-center shadow-sm"
          >
            <div class="text-4xl mb-4">📋</div>
            <p class="text-gray-600 text-lg">No access requests found</p>
            <p class="text-gray-500 text-sm mt-2">
              Start by creating your first access request
            </p>
          </div>

          <div
            *ngFor="let request of requests"
            class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
          >
            <!-- Request Header (Clickable to expand/collapse and view details) -->
            <div
              class="px-6 py-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
              (click)="toggleRequestExpand(request.requestId)"
            >
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-4 flex-1">
                  <div class="text-lg font-semibold text-gray-900">
                    {{ request.requestId }}
                  </div>
                  <span
                    [class]="getStatusBadgeClass(request.status)"
                    class="text-xs px-3 py-1 rounded-full font-semibold"
                  >
                    {{ request.status }}
                  </span>
                  <span
                    *ngIf="request.exception"
                    class="text-xs px-3 py-1 rounded-full bg-red-100 text-red-700 font-semibold"
                  >
                    Exception
                  </span>
                </div>
                <div class="flex items-center gap-4">
                  <div class="text-right text-sm">
                    <div class="text-gray-900 font-semibold">
                      {{ request.applications.length }} application{{
                        request.applications.length !== 1 ? "s" : ""
                      }}
                    </div>
                    <div class="text-gray-500">
                      {{ request.daysRemaining }} days remaining
                    </div>
                  </div>
                  <div class="text-xl text-gray-400">
                    <svg
                      class="w-5 h-5 transition-transform"
                      [class.rotate-180]="expandedState[request.requestId]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 14l-7 7m0 0l-7-7m7 7V3"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <!-- Request Details (Expanded Section) -->
            <div
              *ngIf="expandedState[request.requestId]"
              class="px-6 py-4 border-b border-gray-200 bg-gray-50"
            >
              <div class="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p class="text-xs font-semibold text-gray-600 uppercase">
                    Requested On
                  </p>
                  <p class="text-sm text-gray-900 mt-1">
                    {{ formatDate(request.requestedOn) }}
                  </p>
                </div>
                <div>
                  <p class="text-xs font-semibold text-gray-600 uppercase">
                    Expires On
                  </p>
                  <p class="text-sm text-gray-900 mt-1">
                    {{ formatDate(request.expiresOn) }}
                  </p>
                </div>
              </div>
              <div class="mb-4">
                <p class="text-xs font-semibold text-gray-600 uppercase">
                  Reason
                </p>
                <p class="text-sm text-gray-900 mt-1">{{ request.reason }}</p>
              </div>
              <div class="pt-4 border-t border-gray-300">
                <a
                  [routerLink]="'/request/' + request.requestId"
                  class="inline-block text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                >
                  View Full Details & Take Action →
                </a>
              </div>
            </div>

            <!-- Sub-tickets List -->
            <div
              *ngIf="expandedState[request.requestId]"
              class="divide-y divide-gray-200"
            >
              <div
                *ngFor="let subticket of request.applications; let i = index"
                class="p-6 hover:bg-gray-50 transition-colors"
              >
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <div class="flex items-center gap-3 mb-2">
                      <span
                        class="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded"
                      >
                        {{ subticket.subticketId }}
                      </span>
                      <span
                        [class]="getSubticketStatusBadgeClass(subticket.status)"
                        class="text-xs px-3 py-1 rounded-full font-semibold"
                      >
                        {{ subticket.status }}
                      </span>
                    </div>

                    <!-- Sub-ticket Details Grid -->
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                      <div>
                        <p
                          class="text-xs font-semibold text-gray-600 uppercase"
                        >
                          Application
                        </p>
                        <p class="text-sm text-gray-900 mt-1 font-semibold">
                          {{ subticket.appName }}
                        </p>
                      </div>
                      <div>
                        <p
                          class="text-xs font-semibold text-gray-600 uppercase"
                        >
                          Role
                        </p>
                        <p class="text-sm text-gray-900 mt-1">
                          {{ subticket.role }}
                        </p>
                      </div>
                      <div>
                        <p
                          class="text-xs font-semibold text-gray-600 uppercase"
                        >
                          Status
                        </p>
                        <p class="text-sm text-gray-900 mt-1">
                          {{ subticket.status }}
                        </p>
                      </div>
                      <div>
                        <p
                          class="text-xs font-semibold text-gray-600 uppercase"
                        >
                          App Owner Approval
                        </p>
                        <div class="mt-1">
                          <span
                            *ngIf="!subticket.appOwnerAction"
                            class="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 font-semibold"
                          >
                            Pending
                          </span>
                          <span
                            *ngIf="subticket.appOwnerAction === 'approved'"
                            class="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800 font-semibold"
                          >
                            ✓ Approved
                          </span>
                          <span
                            *ngIf="subticket.appOwnerAction === 'rejected'"
                            class="text-xs px-2 py-1 rounded-full bg-red-100 text-red-800 font-semibold"
                          >
                            ✗ Rejected
                          </span>
                        </div>
                      </div>
                    </div>

                    <!-- Additional Info -->
                    <div
                      class="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-600 space-y-1"
                    >
                      <p>Requested: {{ formatDate(subticket.createdAt) }}</p>
                      <p
                        *ngIf="
                          subticket.updatedAt &&
                          subticket.updatedAt !== subticket.createdAt
                        "
                      >
                        Last Updated: {{ formatDate(subticket.updatedAt) }}
                      </p>
                    </div>
                  </div>

                  <!-- Manager Action Status -->
                  <div class="ml-4 text-right flex-shrink-0">
                    <p
                      class="text-xs font-semibold text-gray-600 uppercase mb-2"
                    >
                      Manager Approval
                    </p>
                    <div>
                      <span
                        *ngIf="!subticket.managerAction"
                        class="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 font-semibold"
                      >
                        Pending
                      </span>
                      <span
                        *ngIf="subticket.managerAction === 'approved'"
                        class="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800 font-semibold"
                      >
                        ✓ Approved
                      </span>
                      <span
                        *ngIf="subticket.managerAction === 'rejected'"
                        class="text-xs px-2 py-1 rounded-full bg-red-100 text-red-800 font-semibold"
                      >
                        ✗ Rejected
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class MyRequestsComponent implements OnInit {
  requests: AccessRequest[] = [];
  expandedState: ExpandedState = {};

  constructor(
    private authService: AuthService,
    private mockDataService: MockDataService,
  ) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  private loadRequests(): void {
    const userId = this.authService.currentUser()?.id || "";
    this.requests = this.mockDataService.getRequestsForRequester(userId);

    // Expand first request by default if there are any
    if (this.requests.length > 0) {
      this.expandedState[this.requests[0].requestId] = true;
    }
  }

  toggleRequestExpand(requestId: string): void {
    this.expandedState[requestId] = !this.expandedState[requestId];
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

  getSubticketStatusBadgeClass(status: string): string {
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
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  }
}
