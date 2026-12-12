import { Injectable, inject, signal } from '@angular/core';
import { finalize, tap } from 'rxjs';
import { EscrowApi } from './escrow-api';
import { CreateEscrowRequest, EscrowTransaction } from '../models/escrow.model';

@Injectable({ providedIn: 'root' })
export class EscrowStore {
  private api = inject(EscrowApi);

  private _escrows = signal<EscrowTransaction[]>([]);
  private _loading = signal(false);
  private _error = signal<string | null>(null);

  escrows = this._escrows.asReadonly();
  loading = this._loading.asReadonly();
  error = this._error.asReadonly();

  loadAll(): void {
    this._loading.set(true);
    this._error.set(null);

    this.api
      .list()
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (list) => this._escrows.set(list),
        error: () => this._error.set('Could not load escrows.'),
      });
  }

  loadOne(id: string): void {
    this._loading.set(true);
    this._error.set(null);

    this.api
      .getById(id)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (escrow) => this.upsert(escrow),
        error: () => this._error.set('Could not load that escrow.'),
      });
  }

  create(payload: CreateEscrowRequest) {
    return this.api.create(payload).pipe(tap((created) => this.upsert(created)));
  }

  fund(id: string) {
    return this.api.fund(id).pipe(tap((updated) => this.upsert(updated)));
  }

  markDelivered(id: string) {
    return this.api.markDelivered(id).pipe(tap((updated) => this.upsert(updated)));
  }

  release(id: string) {
    return this.api.release(id).pipe(tap((updated) => this.upsert(updated)));
  }

  cancel(id: string) {
    return this.api.cancel(id).pipe(tap((updated) => this.upsert(updated)));
  }

  raiseDispute(id: string, reason: string) {
    return this.api.raiseDispute(id, reason).pipe(tap((updated) => this.upsert(updated)));
  }

  resolveDispute(id: string, outcome: 'RELEASE' | 'REFUND') {
    return this.api.resolveDispute(id, outcome).pipe(tap((updated) => this.upsert(updated)));
  }

  private upsert(updated: EscrowTransaction): void {
    const current = this._escrows();
    const idx = current.findIndex((e) => e.id === updated.id);
    if (idx === -1) {
      this._escrows.set([updated, ...current]);
    } else {
      const copy = [...current];
      copy[idx] = updated;
      this._escrows.set(copy);
    }
  }
}