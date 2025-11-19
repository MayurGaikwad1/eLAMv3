import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-placeholder',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pt-20 pl-64 pb-8">
      <div class="max-w-4xl mx-auto px-6">
        <div class="bg-white rounded-lg border border-gray-200 p-12 shadow-sm text-center">
          <div class="text-6xl mb-4">🚀</div>
          <h1 class="text-3xl font-bold text-gray-900 mb-4">{{ title }}</h1>
          <p class="text-gray-600 text-lg mb-8">
            This page is under development. Continue exploring other features or check back soon.
          </p>
          <a routerLink="/dashboard" class="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold">
            Back to Dashboard
          </a>
        </div>
      </div>
    </div>
  `,
})
export class PlaceholderComponent {
  @Input() title = 'Coming Soon';
}
