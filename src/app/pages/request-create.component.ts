import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
} from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { MockDataService } from "../services/mock-data.service";
import { Application, ApplicationRole } from "../models/types";
import { SummaryModalComponent } from "../components/summary-modal.component";

interface AppSelection {
  appId: string;
  appName: string;
  roleId: string;
  roleName: string;
  availableRoles: ApplicationRole[];
}

@Component({
  selector: "app-request-create",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    SummaryModalComponent,
  ],
  template: `
    <div class="pt-20 pl-64 pb-8">
      <div class="max-w-4xl mx-auto px-6">
        <!-- Page Header -->
        <div class="mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">
            Create Access Request
          </h1>
          <p class="text-gray-600">
            Submit a request for new application access. All requests require
            manager and application owner approval.
          </p>
        </div>

        <!-- Form -->
        <form
          [formGroup]="requestForm"
          (ngSubmit)="onSubmit()"
          class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
        >
          <!-- Section 1: Request Details -->
          <div class="p-6 border-b border-gray-200">
            <h2 class="text-lg font-semibold text-gray-900 mb-6">
              Request Details
            </h2>

            <!-- Requester Field (Auto-populated) -->
            <div class="mb-6">
              <label class="form-label">Requester</label>
              <div
                class="block w-full px-4 py-2 rounded-lg border border-gray-200 bg-gray-50 text-gray-900"
              >
                {{ requesterName }} ({{ requesterEmail }})
              </div>
              <input type="hidden" formControlName="requesterId" />
            </div>

            <!-- Reason Field (Multiline) -->
            <div class="mb-6">
              <label for="reason" class="form-label"
                >Reason for Request *</label
              >
              <textarea
                id="reason"
                formControlName="reason"
                rows="4"
                placeholder="Explain why you need access to these applications..."
                class="form-input"
                [class.border-red-500]="isFieldInvalid('reason')"
              ></textarea>
              <div
                *ngIf="isFieldInvalid('reason')"
                class="mt-2 text-sm text-red-600"
              >
                Reason is required
              </div>
            </div>

            <!-- Exception Request Toggle -->
            <div class="mb-6">
              <div class="flex items-center justify-between">
                <div>
                  <label for="exception" class="form-label mb-0"
                    >Exception Request</label
                  >
                  <p class="text-sm text-gray-600 mt-1">
                    Requires additional approval from App Owners
                  </p>
                </div>
                <button
                  type="button"
                  (click)="toggleException()"
                  [class.bg-blue-600]="requestForm.get('exception')?.value"
                  [class.bg-gray-300]="!requestForm.get('exception')?.value"
                  class="relative inline-flex h-8 w-14 flex-shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <span
                    [class.translate-x-7]="requestForm.get('exception')?.value"
                    [class.translate-x-1]="!requestForm.get('exception')?.value"
                    class="pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                  ></span>
                </button>
              </div>
            </div>

            <!-- Requested Till Date Picker (Optional) -->
            <div class="mb-0">
              <label for="requestedTill" class="form-label"
                >Access Expiry Date (Optional)</label
              >
              <input
                type="date"
                id="requestedTill"
                formControlName="requestedTill"
                class="form-input"
              />
              <p class="text-sm text-gray-600 mt-2">
                Default is 90 days from request date
              </p>
            </div>
          </div>

          <!-- Section 2: Add Applications -->
          <div class="p-6 border-b border-gray-200">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-lg font-semibold text-gray-900">
                Add Applications *
              </h2>
              <button
                type="button"
                (click)="addApplication()"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm"
              >
                + Add Application
              </button>
            </div>

            <!-- Applications List -->
            <div formArrayName="applications" class="space-y-4">
              <div
                *ngIf="applicationsArray.length === 0"
                class="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300"
              >
                <p class="text-gray-600 mb-4">No applications added yet</p>
                <button
                  type="button"
                  (click)="addApplication()"
                  class="inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-semibold text-sm"
                >
                  Add Your First Application
                </button>
              </div>

              <div
                *ngFor="let app of applicationsArray.controls; let i = index"
                [formGroup]="getApplicationFormGroup(i)"
                class="p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div class="flex items-start justify-between mb-4">
                  <h3 class="font-semibold text-gray-900">
                    Application {{ i + 1 }}
                  </h3>
                  <button
                    type="button"
                    (click)="removeApplication(i)"
                    class="text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg p-2 transition-colors"
                    title="Remove Application"
                  >
                    <svg
                      class="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <!-- Application Dropdown -->
                  <div>
                    <label class="form-label">Application *</label>
                    <select
                      formControlName="appId"
                      (change)="onApplicationChange(i)"
                      class="form-select"
                      [class.border-red-500]="
                        isApplicationFieldInvalid(i, 'appId')
                      "
                    >
                      <option value="" disabled>Select an application</option>
                      <option
                        *ngFor="let app of availableApplications"
                        [value]="app.id"
                      >
                        {{ app.name }}
                      </option>
                    </select>
                    <div
                      *ngIf="isApplicationFieldInvalid(i, 'appId')"
                      class="mt-2 text-sm text-red-600"
                    >
                      Application is required
                    </div>
                  </div>

                  <!-- Role Dropdown (Dependent on App Selection) -->
                  <div>
                    <label class="form-label">Role *</label>
                    <select
                      formControlName="roleId"
                      class="form-select"
                      [disabled]="!app.get('appId')?.value"
                      [class.border-red-500]="
                        isApplicationFieldInvalid(i, 'roleId')
                      "
                    >
                      <option value="" disabled>Select a role</option>
                      <option
                        *ngFor="let role of getAvailableRolesForApp(i)"
                        [value]="role.id"
                      >
                        {{ role.name }}
                      </option>
                    </select>
                    <div
                      *ngIf="isApplicationFieldInvalid(i, 'roleId')"
                      class="mt-2 text-sm text-red-600"
                    >
                      Role is required
                    </div>
                  </div>
                </div>

                <!-- Role Description -->
                <div
                  *ngIf="app.get('roleId')?.value"
                  class="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200"
                >
                  <p class="text-sm text-blue-800">
                    <span class="font-semibold">{{
                      getRoleDescription(i)
                    }}</span>
                  </p>
                </div>
              </div>
            </div>

            <!-- Validation Error -->
            <div
              *ngIf="isFormSubmitted && applicationsArray.length === 0"
              class="mt-4 p-4 bg-red-50 rounded-lg border border-red-200"
            >
              <p class="text-sm text-red-700">
                <span class="font-semibold"
                  >At least one application is required</span
                >
              </p>
            </div>
          </div>

          <!-- Form Actions -->
          <div
            class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between"
          >
            <a
              routerLink="/dashboard"
              class="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
            >
              Cancel
            </a>
            <button
              type="submit"
              [disabled]="requestForm.invalid && isFormSubmitted"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors font-semibold"
            >
              Review Request
            </button>
          </div>
        </form>
      </div>

      <!-- Summary Modal -->
      <app-summary-modal
        *ngIf="showSummaryModal"
        [requestData]="getRequestSummary()"
        (onConfirm)="submitRequest()"
        (onCancel)="closeSummaryModal()"
      ></app-summary-modal>
    </div>
  `,
})
export class RequestCreateComponent implements OnInit {
  requestForm!: FormGroup;
  availableApplications: Application[] = [];
  showSummaryModal = false;
  isFormSubmitted = false;
  private applicationRolesMap = new Map<string, ApplicationRole[]>();

  requesterName = "";
  requesterEmail = "";

  get applicationsArray(): FormArray {
    return this.requestForm.get("applications") as FormArray;
  }

  getApplicationFormGroup(index: number): FormGroup {
    return this.applicationsArray.at(index) as FormGroup;
  }

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private mockDataService: MockDataService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadData();
  }

  private initializeForm(): void {
    this.requestForm = this.fb.group({
      requesterId: [this.authService.currentUser()?.id || ""],
      reason: ["", Validators.required],
      exception: [false],
      requestedTill: [""],
      applications: this.fb.array([], Validators.required),
    });
  }

  private loadData(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.requesterName = user.name;
      this.requesterEmail = user.email;
    }

    this.availableApplications = this.mockDataService.getApplications();

    for (const app of this.availableApplications) {
      this.applicationRolesMap.set(app.id, app.roles);
    }
  }

  addApplication(): void {
    const appGroup = this.fb.group({
      appId: ["", Validators.required],
      roleId: ["", Validators.required],
    });

    this.applicationsArray.push(appGroup);
  }

  removeApplication(index: number): void {
    this.applicationsArray.removeAt(index);
  }

  onApplicationChange(index: number): void {
    const appControl = this.applicationsArray.at(index).get("appId");
    const roleControl = this.applicationsArray.at(index).get("roleId");

    if (appControl && roleControl) {
      roleControl.reset("");
      roleControl.updateValueAndValidity();
    }
  }

  getAvailableRolesForApp(index: number): ApplicationRole[] {
    const appId = this.applicationsArray.at(index).get("appId")?.value;
    if (!appId) {
      return [];
    }
    return this.applicationRolesMap.get(appId) || [];
  }

  getRoleDescription(index: number): string {
    const appId = this.applicationsArray.at(index).get("appId")?.value;
    const roleId = this.applicationsArray.at(index).get("roleId")?.value;

    if (!appId || !roleId) {
      return "";
    }

    const roles = this.applicationRolesMap.get(appId) || [];
    const role = roles.find((r) => r.id === roleId);
    return role?.description || "";
  }

  toggleException(): void {
    const exceptionControl = this.requestForm.get("exception");
    if (exceptionControl) {
      exceptionControl.setValue(!exceptionControl.value);
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.requestForm.get(fieldName);
    return !!(field && field.invalid && (this.isFormSubmitted || field.dirty));
  }

  isApplicationFieldInvalid(index: number, fieldName: string): boolean {
    const field = this.applicationsArray.at(index).get(fieldName);
    return !!(field && field.invalid && (this.isFormSubmitted || field.dirty));
  }

  onSubmit(): void {
    this.isFormSubmitted = true;

    if (this.requestForm.invalid) {
      return;
    }

    this.showSummaryModal = true;
  }

  closeSummaryModal(): void {
    this.showSummaryModal = false;
  }

  getRequestSummary(): any {
    const formValue = this.requestForm.value;
    const appsList = formValue.applications.map((app: any) => {
      const appData = this.availableApplications.find(
        (a) => a.id === app.appId,
      );
      const roleData = this.applicationRolesMap
        .get(app.appId)
        ?.find((r) => r.id === app.roleId);

      return {
        app: appData?.name || app.appId,
        role: roleData?.name || app.roleId,
        sensitivity: appData?.sensitivity || "unknown",
      };
    });

    return {
      requesterName: this.requesterName,
      requesterEmail: this.requesterEmail,
      reason: formValue.reason,
      exception: formValue.exception,
      requestedTill: formValue.requestedTill || this.getDefaultExpiryDate(),
      applications: appsList,
      subticketCount: appsList.length,
    };
  }

  private getDefaultExpiryDate(): string {
    const date = new Date();
    date.setDate(date.getDate() + 90);
    return date.toISOString().split("T")[0];
  }

  submitRequest(): void {
    const formValue = this.requestForm.value;

    // Create the access request using the service
    this.mockDataService.createAccessRequest({
      requesterId: formValue.requesterId,
      reason: formValue.reason,
      exception: formValue.exception,
      requestedTill: formValue.requestedTill,
      applications: formValue.applications,
    });

    // Close modal and reset form
    this.showSummaryModal = false;
    this.requestForm.reset();
    this.isFormSubmitted = false;

    // Navigate back to dashboard
    this.router.navigate(["/dashboard"]);
  }
}
