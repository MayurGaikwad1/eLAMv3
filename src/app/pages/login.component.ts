import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/types';

interface RoleOption {
  role: UserRole;
  name: string;
  description: string;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div class="max-w-2xl w-full">
        <!-- Header -->
        <div class="text-center mb-12">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-lg mb-4">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <h1 class="text-4xl font-bold text-gray-900 mb-2">Enterprise eLAM</h1>
          <p class="text-xl text-gray-600">Logical Access Management System</p>
        </div>

        <!-- Role Selection -->
        <div class="mb-12">
          <h2 class="text-2xl font-semibold text-gray-900 mb-8 text-center">Select Your Role</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              *ngFor="let role of roles"
              (click)="selectRole(role.role)"
              class="p-6 rounded-lg border-2 border-gray-200 hover:border-blue-600 hover:bg-blue-50 transition-all duration-200 text-left"
            >
              <div class="flex items-center gap-4">
                <div [class]="'w-12 h-12 rounded-lg flex items-center justify-center text-white text-lg font-semibold ' + role.color">
                  {{ role.icon }}
                </div>
                <div>
                  <h3 class="font-semibold text-gray-900 text-lg">{{ role.name }}</h3>
                  <p class="text-sm text-gray-600 mt-1">{{ role.description }}</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- Demo Info -->
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
          <p class="text-sm text-gray-700">
            <span class="font-semibold">Demo Mode:</span> Select any role to explore the system with pre-populated data. You can switch roles anytime from the sidebar.
          </p>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  roles: RoleOption[] = [
    {
      role: 'requester',
      name: 'Requester / Employee',
      description: 'Submit and manage access requests',
      icon: '👤',
      color: 'bg-blue-600',
    },
    {
      role: 'manager',
      name: 'Manager',
      description: 'Review and approve requests',
      icon: '👨‍💼',
      color: 'bg-green-600',
    },
    {
      role: 'app-owner',
      name: 'Application Owner',
      description: 'Manage application access',
      icon: '🔑',
      color: 'bg-purple-600',
    },
    {
      role: 'admin',
      name: 'Administrator',
      description: 'System administration and audit',
      icon: '⚙️',
      color: 'bg-orange-600',
    },
  ];

  constructor(private authService: AuthService) {}

  selectRole(role: UserRole): void {
    this.authService.login(role);
  }
}
