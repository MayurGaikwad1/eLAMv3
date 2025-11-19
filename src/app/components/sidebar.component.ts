import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles: string[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-200 overflow-y-auto">
      <!-- Logo/Title -->
      <div class="p-6 border-b border-gray-200">
        <h1 class="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          eLAM
        </h1>
      </div>

      <!-- Current Role Badge with Switcher -->
      <div class="px-6 py-4 bg-blue-50 border-b border-gray-200">
        <div class="text-xs text-gray-600 mb-2">Current Role</div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <div class="text-sm font-semibold text-blue-700 capitalize">{{ authService.currentRole() }}</div>
          <button
            (click)="toggleRoleDropdown()"
            class="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Switch
          </button>
        </div>
        <div *ngIf="showRoleDropdown" class="bg-white border border-gray-200 rounded-md shadow-lg p-2 mt-2">
          <button
            *ngFor="let role of availableRoles"
            (click)="switchRole(role)"
            [class.bg-blue-50]="authService.currentRole() === role"
            class="w-full text-left px-3 py-2 text-sm rounded hover:bg-gray-100 transition-colors text-gray-700 capitalize"
          >
            {{ role }}
          </button>
        </div>
      </div>

      <!-- Navigation Items -->
      <nav class="p-4 space-y-1">
        <div *ngFor="let item of visibleNavItems" class="mb-6">
          <div class="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-3">
            {{ getGroupLabel(item.route) }}
          </div>
          <a
            [routerLink]="item.route"
            routerLinkActive="bg-blue-50 text-blue-600"
            [routerLinkActiveOptions]="{ exact: false }"
            class="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <span [innerHTML]="item.icon" class="w-5 h-5 flex-shrink-0"></span>
            <span>{{ item.label }}</span>
          </a>
        </div>
      </nav>

      <!-- Footer -->
      <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gray-50">
        <div class="text-xs text-gray-600 mb-3">{{ authService.currentUser()?.name }}</div>
        <button
          (click)="logout()"
          class="w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors text-left"
        >
          Logout
        </button>
      </div>
    </div>
  `,
})
export class SidebarComponent {
  showRoleDropdown = false;
  availableRoles: ('requester' | 'manager' | 'app-owner' | 'admin')[] = [
    'requester',
    'manager',
    'app-owner',
    'admin',
  ];

  navItems: NavItem[] = [
    {
      label: 'Dashboard',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-3m0 0l7-4 7 4M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9m-9 16l-7-4m0 0l-2-3m2 3v10a1 1 0 001 1h12a1 1 0 001-1v-10m0 0l2-3"/></svg>',
      route: '/dashboard',
      roles: ['requester', 'manager', 'app-owner', 'admin'],
    },
    {
      label: 'Create Request',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>',
      route: '/request/create',
      roles: ['requester'],
    },
    {
      label: 'My Requests',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
      route: '/requests',
      roles: ['requester'],
    },
    {
      label: 'Approvals',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>',
      route: '/approvals',
      roles: ['manager', 'app-owner'],
    },
    {
      label: 'Applications',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6z"/></svg>',
      route: '/admin/applications',
      roles: ['admin'],
    },
    {
      label: 'Exception Rules',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
      route: '/admin/rules',
      roles: ['admin'],
    },
    {
      label: 'Audit Logs',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>',
      route: '/admin/audit',
      roles: ['admin'],
    },
    {
      label: 'Reminders',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 1115 15.414V17z"/></svg>',
      route: '/admin/reminders',
      roles: ['admin'],
    },
    {
      label: 'Notifications',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 1115 15.414V17z"/></svg>',
      route: '/notifications',
      roles: ['requester', 'manager', 'app-owner', 'admin'],
    },
  ];

  constructor(public authService: AuthService) {}

  get visibleNavItems(): NavItem[] {
    const role = this.authService.currentRole();
    return this.navItems.filter((item) => item.roles.includes(role));
  }

  getGroupLabel(route: string): string {
    if (route.startsWith('/admin')) return 'Administration';
    if (route.startsWith('/request')) return 'Requests';
    if (route.startsWith('/approvals')) return 'Approvals';
    return 'Main';
  }

  logout(): void {
    this.authService.logout();
  }

  toggleRoleDropdown(): void {
    this.showRoleDropdown = !this.showRoleDropdown;
  }

  switchRole(role: 'requester' | 'manager' | 'app-owner' | 'admin'): void {
    this.authService.switchRole(role);
    this.showRoleDropdown = false;
  }
}
