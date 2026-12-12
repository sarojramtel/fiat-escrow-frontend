import { Component, inject, computed, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Auth } from '../../../core/auth/auth';
import { EscrowStore } from '../../../core/escrow/escrow-store';
import {
  ACTION_LABELS,
  STATUS_LABELS,
  allowedActions,
} from '../../../core/escrow/escrow-state.util';
import { EscrowAction } from '../../../core/models/escrow.model';

@Component({
  selector: 'app-escrow-detail',
  imports: [RouterLink],
  template: `
    <p><a routerLink="/dashboard">Back to dashboard</a></p>

    @if (store.loading() && !escrow()) {
      <p>Loading...</p>
    }

    @if (store.error()) {
      <p>{{ store.error() }}</p>
    }

    @if (escrow(); as e) {
      <h2>Escrow {{ e.id }}</h2>

      <table>
        <tbody>
          <tr><th>Status</th><td>{{ statusLabels[e.status] }}</td></tr>
          <tr><th>Buyer</th><td>{{ e.buyerName }}</td></tr>
          <tr><th>Seller</th><td>{{ e.sellerName }}</td></tr>
          <tr><th>Amount</th><td>{{ e.amount }} {{ e.currency }}</td></tr>
          <tr><th>Description</th><td>{{ e.description }}</td></tr>
          <tr><th>Created</th><td>{{ e.createdAt }}</td></tr>
          <tr><th>Last updated</th><td>{{ e.updatedAt }}</td></tr>
        </tbody>
      </table>

      <h3>Actions</h3>

      @if (actions().length === 0) {
        <p>No actions available for you at this stage.</p>
      }

      @for (action of actions(); track action) {
        <button type="button" (click)="runAction(action)" [disabled]="submitting()">
          {{ actionLabels[action] }}
        </button>
      }

      @if (errorMessage()) {
        <p>{{ errorMessage() }}</p>
      }
    }
  `,
})
export class EscrowDetail implements OnInit {
  private route = inject(ActivatedRoute);
  protected auth = inject(Auth);
  protected store = inject(EscrowStore);

  protected statusLabels = STATUS_LABELS;
  protected actionLabels = ACTION_LABELS;

  protected submitting = signal(false);
  protected errorMessage = signal<string | null>(null);

  private id = this.route.snapshot.paramMap.get('id')!;

  escrow = computed(() => this.store.escrows().find((e) => e.id === this.id) ?? null);

  actions = computed(() => {
    const role = this.auth.currentRole();
    const e = this.escrow();
    if (!role || !e) return [];
    return allowedActions(e.status, role);
  });

  ngOnInit(): void {
    // Always refetch on open so status reflects the latest server state,
    // even if the record already exists in the store from the list page.
    this.store.loadOne(this.id);
  }

  runAction(action: EscrowAction): void {
    this.submitting.set(true);
    this.errorMessage.set(null);

    const done = () => this.submitting.set(false);
    const fail = () => {
      this.submitting.set(false);
      this.errorMessage.set('Action failed. Please try again.');
    };

    switch (action) {
      case 'FUND':
        this.store.fund(this.id).subscribe({ next: done, error: fail });
        break;
      case 'MARK_DELIVERED':
        this.store.markDelivered(this.id).subscribe({ next: done, error: fail });
        break;
      case 'RELEASE':
        this.store.release(this.id).subscribe({ next: done, error: fail });
        break;
      case 'CANCEL':
        this.store.cancel(this.id).subscribe({ next: done, error: fail });
        break;
      case 'RAISE_DISPUTE': {
        const reason = prompt('Reason for dispute:');
        if (reason) {
          this.store.raiseDispute(this.id, reason).subscribe({ next: done, error: fail });
        } else {
          this.submitting.set(false);
        }
        break;
      }
      case 'RESOLVE_RELEASE':
        this.store.resolveDispute(this.id, 'RELEASE').subscribe({ next: done, error: fail });
        break;
      case 'RESOLVE_REFUND':
        this.store.resolveDispute(this.id, 'REFUND').subscribe({ next: done, error: fail });
        break;
    }
  }
}