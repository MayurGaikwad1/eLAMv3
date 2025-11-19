import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EntriesPipe } from '../pipes/entries.pipe';

@Component({
  selector: 'app-summary-modal',
  standalone: true,
  imports: [CommonModule, EntriesPipe],
  template: `
    <div class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <!-- Header -->
        <div class="px-6 py-4 border-b border-gray-200 sticky top-0 bg-white">
          <h2 class="text-2xl font-bold text-gray-900">Review Your Request</h2>
          <p class="text-gray-600 mt-1">Please review the details before submitting</p>
        </div>

        <!-- Content -->
        <div class="p-6 space-y-6">
          <!-- Request Details Section -->
          <div class="border-b border-gray-200 pb-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Request Details</h3>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-gray-600 font-semibold">Requester</p>
                <p class="text-gray-900 mt-1">{{ requestData.requesterName }}</p>
                <p class="text-sm text-gray-600">{{ requestData.requesterEmail }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600 font-semibold">Request Type</p>
                <p class="text-gray-900 mt-1">
                  <span *ngIf="!requestData.exception" class="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                    Standard
                  </span>
                  <span *ngIf="requestData.exception" class="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold">
                    Exception Required
                  </span>
                </p>
              </div>
            </div>
          </div>

          <!-- Reason Section -->
          <div class="border-b border-gray-200 pb-6">
            <p class="text-sm text-gray-600 font-semibold mb-2">Reason for Request</p>
            <p class="text-gray-900 bg-gray-50 p-4 rounded-lg">{{ requestData.reason }}</p>
          </div>

          <!-- Applications Section -->
          <div class="border-b border-gray-200 pb-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Applications Requested</h3>
            <div class="space-y-3">
              <div *ngFor="let app of requestData.applications" class="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div class="flex items-start justify-between mb-2">
                  <div>
                    <p class="font-semibold text-gray-900">{{ app.app }}</p>
                    <p class="text-sm text-gray-600">Role: {{ app.role }}</p>
                  </div>
                  <span [class]="getSensitivityBadgeClass(app.sensitivity)" class="px-3 py-1 rounded-full text-xs font-semibold">
                    {{ app.sensitivity | uppercase }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Subtickets Section -->
          <div class="border-b border-gray-200 pb-6">
            <div
              (click)="toggleSubtickets()"
              class="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-3 rounded-lg transition-colors"
            >
              <div>
                <h3 class="font-semibold text-gray-900">Subtickets That Will Be Created</h3>
                <p class="text-sm text-gray-600 mt-1">{{ requestData.subticketCount }} subticket(s) will be generated</p>
              </div>
              <svg
                [class.rotate-180]="showSubtickets"
                class="w-5 h-5 text-gray-600 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>

            <div *ngIf="showSubtickets" class="mt-4 space-y-3">
              <div *ngFor="let entry of requestData.applications | entries; let idx = index" class="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p class="font-semibold text-blue-900">Subticket {{ idx + 1 }}</p>
                <p class="text-sm text-blue-800 mt-2">Application: {{ entry[1].app }}</p>
                <p class="text-sm text-blue-800">Role: {{ entry[1].role }}</p>
                <div class="mt-3 space-y-2">
                  <p class="text-xs text-blue-700">
                    <span class="font-semibold">Status:</span> Will be created in "Pending Manager Approval" state
                  </p>
                  <p class="text-xs text-blue-700">
                    <span class="font-semibold">Workflow:</span> Manager Approval → App Owner Approval
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Expiry Section -->
          <div>
            <p class="text-sm text-gray-600 font-semibold mb-2">Access Expiry Date</p>
            <p class="text-gray-900 bg-blue-50 p-4 rounded-lg border border-blue-200">
              {{ requestData.requestedTill }} (90 days from approval)
            </p>
            <p class="text-xs text-gray-600 mt-2">Access will be automatically revoked on this date unless renewed</p>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between sticky bottom-0">
          <button
            (click)="cancelRequest()"
            class="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
          >
            Cancel
          </button>
          <button
            (click)="confirmRequest()"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
          >
            Submit Request
          </button>
        </div>
      </div>
    </div>
  `,
})
export class SummaryModalComponent {
  @Input() requestData: any;
  @Output() onConfirm = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();

  showSubtickets = true;

  toggleSubtickets(): void {
    this.showSubtickets = !this.showSubtickets;
  }

  confirmRequest(): void {
    this.onConfirm.emit();
  }

  cancelRequest(): void {
    this.onCancel.emit();
  }

  getSensitivityBadgeClass(sensitivity: string): string {
    const classes: Record<string, string> = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800',
    };
    return classes[sensitivity] || 'bg-gray-100 text-gray-800';
  }
}
