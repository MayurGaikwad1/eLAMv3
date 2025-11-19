import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { UserRole, User } from '../models/types';
import { MockDataService } from './mock-data.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  currentRole = signal<UserRole>('requester');
  currentUser = signal<User | null>(null);
  isAuthenticated = signal(false);

  constructor(
    private mockDataService: MockDataService,
    private router: Router,
  ) {}

  login(role: UserRole): void {
    this.currentRole.set(role);
    this.currentUser.set(this.mockDataService.getCurrentUser(role));
    this.isAuthenticated.set(true);
    this.router.navigate(['/dashboard']);
  }

  logout(): void {
    this.currentRole.set('requester');
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  switchRole(role: UserRole): void {
    this.currentRole.set(role);
    this.currentUser.set(this.mockDataService.getCurrentUser(role));
    this.router.navigate(['/dashboard']);
  }

  getCurrentRole(): UserRole {
    return this.currentRole();
  }

  getCurrentUser(): User | null {
    return this.currentUser();
  }

  isAdmin(): boolean {
    return this.currentRole() === 'admin';
  }

  isManager(): boolean {
    return this.currentRole() === 'manager';
  }

  isAppOwner(): boolean {
    return this.currentRole() === 'app-owner';
  }

  isRequester(): boolean {
    return this.currentRole() === 'requester';
  }
}
