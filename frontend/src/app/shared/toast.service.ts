import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
  title?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly messages = signal<ToastMessage[]>([]);
  private nextId = 1;

  show(text: string, type: ToastMessage['type'] = 'info', title: string = type) {
    const msg = { id: this.nextId++, text, type, title };
    this.messages.update(items => [...items, msg]);
    window.setTimeout(() => this.close(msg.id), 3600);
  }

  close(id: number) {
    this.messages.update(items => items.filter(i => i.id !== id));
  }
}
