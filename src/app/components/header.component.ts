import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { MockDataService } from '../services/mock-data.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="fixed top-0 left-64 right-0 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-40">
      <!-- Page Title and Breadcrumb -->
      <div>
        <h2 class="text-lg font-semibold text-gray-900">{{ getPageTitle() }}</h2>
      </div>

      <!-- Right Section -->
      <div class="flex items-center gap-4">
        <!-- Notifications Bell -->
        <button class="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors" [routerLink]="'/notifications'">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 1115 15.414V17z"/>
          </svg>
          <span *ngIf="unreadCount > 0" class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <!-- User Menu -->
        <div class="flex items-center gap-3 pl-4 border-l border-gray-200">
          <div class="text-right">
            <div class="text-sm font-medium text-gray-900">{{ authService.currentUser()?.name }}</div>
            <div class="text-xs text-gray-500">{{ authService.currentUser()?.department }}</div>
          </div>
          <div class="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
            {{ getInitials(authService.currentUser()?.name || '') }}
          </div>
        </div>
      </div>
    </div>
  `,
})
export class HeaderComponent implements OnInit {
  currentUrl = '';
  unreadCount = 0;

  constructor(
    public authService: AuthService,
    private mockDataService: MockDataService,
    private router: Router,
  ) {
    this.calculateUnreadCount();
  }

  ngOnInit(): void {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentUrl = event.url || '';
      });
  }

  getPageTitle(): string {
    const titleMap: Record<string, string> = {
      '/dashboard': 'Dashboard',
      '/request/create': 'Create Access Request',
      '/requests': 'My Requests',
      '/approvals': 'Approvals Queue',
      '/notifications': 'Notifications',
      '/admin/applications': 'Application Registry',
      '/admin/rules': 'Exception Rules',
      '/admin/audit': 'Audit Logs',
      '/admin/reminders': 'Reminder & Revocation Monitor',
    };

    for (const [path, title] of Object.entries(titleMap)) {
      if (this.currentUrl.includes(path)) {
        return title;
      }
    }

    return 'Dashboard';
  }

  calculateUnreadCount(): void {
    const userId = this.authService.currentUser()?.id || '';
    const notifications = this.mockDataService.getNotificationsForUser(userId);
    this.unreadCount = notifications.filter((n) => !n.read).length;
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  }
}
