import { Component, inject } from '@angular/core';

import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div id="toast-stack">
      @for (msg of toast.messages(); track msg.id) {
        <article class="toast-card" [class.toast-card--success]="msg.type === 'success'" [class.toast-card--error]="msg.type === 'error'" [class.toast-card--info]="msg.type === 'info'">
          <span class="toast-card__icon">{{ msg.type === 'success' ? '✓' : msg.type === 'error' ? '!' : 'i' }}</span>
          <div class="toast-card__body">
            <div class="toast-card__title">{{ msg.title }}</div>
            <div class="toast-card__text">{{ msg.text }}</div>
          </div>
          <button class="toast-card__close" type="button" (click)="toast.close(msg.id)">×</button>
        </article>
      }
    </div>
  `
})
export class ToastComponent {
  readonly toast = inject(ToastService);
}
