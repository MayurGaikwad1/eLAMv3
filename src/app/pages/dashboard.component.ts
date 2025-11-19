import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { MockDataService } from '../services/mock-data.service';
import { AccessRequest, ApprovalTask, Notification } from '../models/types';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pt-20 pl-64 pb-8">
      <div class="max-w-7xl mx-auto px-6">
        <!-- Stats Section -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div *ngFor="let stat of stats" class="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-600">{{ stat.label }}</p>
                <p class="text-3xl font-bold text-gray-900 mt-1">{{ stat.value }}</p>
              </div>
              <div class="text-4xl">{{ stat.icon }}</div>
            </div>
          </div>
        </div>

        <!-- Role-Specific Content -->
        <div *ngIf="authService.isRequester()" class="space-y-8">
          <!-- Create Request CTA -->
          <div class="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-8 text-white shadow-lg">
            <h2 class="text-2xl font-bold mb-2">Need Access to an Application?</h2>
            <p class="text-blue-100 mb-6">Submit a new access request and track the approval status in real-time.</p>
            <a
              routerLink="/request/create"
              class="inline-block px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-colors"
            >
              Create New Request
            </a>
          </div>

          <!-- My Requests -->
          <div class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-gray-200">
              <h3 class="text-lg font-semibold text-gray-900">My Access Requests</h3>
            </div>
            <div class="divide-y divide-gray-200">
              <div
                *ngFor="let request of requesterRequests"
                class="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                [routerLink]="'/request/' + request.requestId"
              >
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <div class="flex items-center gap-3 mb-2">
                      <h4 class="font-semibold text-gray-900">{{ request.requestId }}</h4>
                      <span [class]="getStatusBadgeClass(request.status)" class="text-xs px-3 py-1 rounded-full font-semibold">
                        {{ request.status }}
                      </span>
                      <span *ngIf="request.exception" class="text-xs px-3 py-1 rounded-full bg-red-100 text-red-700 font-semibold">
                        Exception
                      </span>
                    </div>
                    <p class="text-gray-700 mb-2">{{ request.reason }}</p>
                    <div class="flex items-center gap-4 text-sm text-gray-600">
                      <div>
                        <span class="font-semibold">Apps:</span> {{ request.applications.length }}
                      </div>
                      <div>
                        <span class="font-semibold">Expires in:</span> {{ request.daysRemaining }} days
                      </div>
                    </div>
                  </div>
                  <div class="text-right">
                    <div class="text-2xl">→</div>
                  </div>
                </div>
              </div>
              <div *ngIf="requesterRequests.length === 0" class="p-6 text-center text-gray-500">
                No access requests yet
              </div>
            </div>
          </div>
        </div>

        <!-- Manager Dashboard -->
        <div *ngIf="authService.isManager()" class="space-y-8">
          <div class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-gray-200">
              <h3 class="text-lg font-semibold text-gray-900">Pending Manager Approvals</h3>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700">Request ID</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700">Requester</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700">Applications</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700">Submitted</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-200">
                  <tr *ngFor="let task of managerTasks" class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 text-sm font-semibold text-gray-900">{{ task.requestId }}</td>
                    <td class="px-6 py-4 text-sm text-gray-700">{{ task.requesterName }}</td>
                    <td class="px-6 py-4 text-sm text-gray-700">{{ task.appName }}</td>
                    <td class="px-6 py-4 text-sm text-gray-500">{{ formatDate(task.submittedDate) }}</td>
                    <td class="px-6 py-4 text-sm">
                      <a
                        [routerLink]="'/approvals/manager/' + task.subticketId"
                        class="text-blue-600 hover:text-blue-800 font-semibold"
                      >
                        Review
                      </a>
                    </td>
                  </tr>
                  <tr *ngIf="managerTasks.length === 0">
                    <td colspan="5" class="px-6 py-8 text-center text-gray-500">
                      No pending approvals
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- App Owner Dashboard -->
        <div *ngIf="authService.isAppOwner()" class="space-y-8">
          <div class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-gray-200">
              <h3 class="text-lg font-semibold text-gray-900">Application Subtickets Queue</h3>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700">Subticket ID</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700">App</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700">Role</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700">Requester</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700">Manager Decision</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-200">
                  <tr *ngFor="let task of appOwnerTasks" class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 text-sm font-semibold text-gray-900">{{ task.subticketId }}</td>
                    <td class="px-6 py-4 text-sm text-gray-700">{{ task.appName }}</td>
                    <td class="px-6 py-4 text-sm text-gray-700">{{ task.role }}</td>
                    <td class="px-6 py-4 text-sm text-gray-700">{{ task.requesterName }}</td>
                    <td class="px-6 py-4 text-sm">
                      <span *ngIf="task.exceptionFlag" class="text-red-700 font-semibold">Exception (Skipped)</span>
                      <span *ngIf="!task.exceptionFlag" class="text-green-700 font-semibold">Approved</span>
                    </td>
                    <td class="px-6 py-4 text-sm">
                      <a [routerLink]="'/approvals/app-owner/' + task.subticketId" class="text-blue-600 hover:text-blue-800 font-semibold">
                        Review
                      </a>
                    </td>
                  </tr>
                  <tr *ngIf="appOwnerTasks.length === 0">
                    <td colspan="6" class="px-6 py-8 text-center text-gray-500">
                      No pending approvals
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Admin Dashboard -->
        <div *ngIf="authService.isAdmin()" class="space-y-8">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Quick Actions -->
            <div class="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
              <h3 class="font-semibold text-gray-900 mb-4">Admin Actions</h3>
              <div class="space-y-3">
                <a routerLink="/admin/applications" class="block p-3 hover:bg-gray-50 rounded-lg text-gray-700 hover:text-gray-900 transition-colors">
                  → Manage Applications
                </a>
                <a routerLink="/admin/rules" class="block p-3 hover:bg-gray-50 rounded-lg text-gray-700 hover:text-gray-900 transition-colors">
                  → Configure Exception Rules
                </a>
                <a routerLink="/admin/audit" class="block p-3 hover:bg-gray-50 rounded-lg text-gray-700 hover:text-gray-900 transition-colors">
                  → View Audit Logs
                </a>
                <a routerLink="/admin/reminders" class="block p-3 hover:bg-gray-50 rounded-lg text-gray-700 hover:text-gray-900 transition-colors">
                  → Monitor Reminders
                </a>
              </div>
            </div>

            <!-- System Status -->
            <div class="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
              <h3 class="font-semibold text-gray-900 mb-4">System Health</h3>
              <div class="space-y-3">
                <div class="flex justify-between items-center py-2 border-b border-gray-100">
                  <span class="text-gray-700">Active Requests</span>
                  <span class="text-xl font-bold text-gray-900">{{ adminStats?.totalRequests }}</span>
                </div>
                <div class="flex justify-between items-center py-2 border-b border-gray-100">
                  <span class="text-gray-700">Registered Users</span>
                  <span class="text-xl font-bold text-gray-900">{{ adminStats?.totalUsers }}</span>
                </div>
                <div class="flex justify-between items-center py-2 border-b border-gray-100">
                  <span class="text-gray-700">Applications</span>
                  <span class="text-xl font-bold text-gray-900">{{ adminStats?.totalApplications }}</span>
                </div>
                <div class="flex justify-between items-center py-2">
                  <span class="text-gray-700">Audit Logs</span>
                  <span class="text-xl font-bold text-gray-900">{{ adminStats?.auditLogs }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  requesterRequests: AccessRequest[] = [];
  managerTasks: ApprovalTask[] = [];
  appOwnerTasks: ApprovalTask[] = [];
  adminStats: any = {};
  stats: any[] = [];

  constructor(
    public authService: AuthService,
    private mockDataService: MockDataService,
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    const role = this.authService.currentRole();
    const userId = this.authService.currentUser()?.id || '';

    if (role === 'requester') {
      this.requesterRequests = this.mockDataService.getRequestsForRequester(userId);
      const roleStats = this.mockDataService.getRoleBasedStats('requester');
      this.stats = [
        { label: 'Total Requests', value: roleStats.total || 0, icon: '📋' },
        { label: 'Pending', value: roleStats.pending || 0, icon: '⏳' },
        { label: 'Approved', value: roleStats.approved || 0, icon: '✅' },
        { label: 'Rejected', value: roleStats.rejected || 0, icon: '❌' },
      ];
    } else if (role === 'manager') {
      this.managerTasks = this.mockDataService.getApprovalTasksForRole('manager');
      const roleStats = this.mockDataService.getRoleBasedStats('manager');
      this.stats = [
        { label: 'Pending Approvals', value: roleStats.pending || 0, icon: '⏳' },
        { label: 'Total Requests', value: roleStats.total || 0, icon: '📋' },
        { label: 'Approved Today', value: 2, icon: '✅' },
        { label: 'Rejection Rate', value: '5%', icon: '❌' },
      ];
    } else if (role === 'app-owner') {
      this.appOwnerTasks = this.mockDataService.getApprovalTasksForRole('app-owner');
      const roleStats = this.mockDataService.getRoleBasedStats('app-owner');
      this.stats = [
        { label: 'Pending Reviews', value: roleStats.pending || 0, icon: '🔍' },
        { label: 'Total Subtickets', value: roleStats.total || 0, icon: '🎫' },
        { label: 'Approved', value: 8, icon: '✅' },
        { label: 'Rejected', value: 1, icon: '❌' },
      ];
    } else if (role === 'admin') {
      const roleStats = this.mockDataService.getRoleBasedStats('admin');
      this.adminStats = roleStats;
      this.stats = [
        { label: 'Total Requests', value: roleStats.totalRequests || 0, icon: '📋' },
        { label: 'Applications', value: roleStats.totalApplications || 0, icon: '📱' },
        { label: 'Users', value: roleStats.totalUsers || 0, icon: '👥' },
        { label: 'Audit Events', value: roleStats.auditLogs || 0, icon: '📊' },
      ];
    }
  }

  getStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      'Pending Manager Approval': 'bg-yellow-100 text-yellow-800',
      'Pending App Owner Approval': 'bg-blue-100 text-blue-800',
      Approved: 'bg-green-100 text-green-800',
      Rejected: 'bg-red-100 text-red-800',
      'Pushback / Need More Info': 'bg-orange-100 text-orange-800',
      Revoked: 'bg-red-100 text-red-800',
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}
