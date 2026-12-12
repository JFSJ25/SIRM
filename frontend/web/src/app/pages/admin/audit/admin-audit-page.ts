import { Component, computed, inject, signal } from '@angular/core';
import { AdminApiService, adminApiErrorMessage } from '../../../core/admin/admin-api.service';

@Component({
  selector: 'app-admin-audit-page',
  templateUrl: './admin-audit-page.html',
  styleUrl: '../admin-shared.css',
})
export class AdminAuditPage {
  protected readonly data = inject(AdminApiService);
  protected readonly errorMessage = signal('');
  protected readonly query = signal('');
  protected readonly date = signal('');
  protected readonly entries = computed(() => {
    const query = this.query().trim().toLocaleLowerCase('es');
    return this.data.auditEntries().filter((entry) => {
      const content =
        `${entry.actor} ${entry.action} ${entry.reference} ${entry.detail}`.toLocaleLowerCase('es');
      return (!query || content.includes(query)) && (!this.date() || entry.date === this.date());
    });
  });

  constructor() {
    void this.data.loadAudit().catch((error: unknown) => {
      this.errorMessage.set(adminApiErrorMessage(error, 'No se pudo cargar la auditoría.'));
    });
  }

  protected updateQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected updateDate(event: Event): void {
    this.date.set((event.target as HTMLInputElement).value);
  }
}
