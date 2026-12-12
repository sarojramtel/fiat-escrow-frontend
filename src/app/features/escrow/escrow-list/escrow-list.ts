import { Component, inject, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from '../../../core/auth/auth';
import { EscrowStore } from '../../../core/escrow/escrow-store';
import {
  ACTION_LABELS,
  STATUS_LABELS,
  allowedActions,
} from '../../../core/escrow/escrow-state.util';
import { EscrowAction, EscrowTransaction } from '../../../core/models/escrow.model';

@Component({
  selector: 'app-escrow-list',
  imports: [RouterLink],
  template: `
    <h2>Your escrows</h2>

    <p>
      <a routerLink="/escrows/new">+ New escrow</a>
      &nbsp;|&nbsp;
      <button type="button" (click)="auth.logout()">Logout</button>
    </p>

    @if (store.loading()) {
      <p>Loading...</p>
    }

    @if (store.error()) {
      <p>{{ store.error() }}</p>
    }

    @if (!store.loading() && store.escrows().length === 0) {
      <p>No escrows yet.</p>
    }

    @if (store.escrows().length > 0) {
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Counterparty</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (escrow of store.escrows(); track escrow.id) {
            <tr>
              <td><a [routerLink]="['/escrows', escrow.id]">{{ escrow.id }}</a></td>
              <td>{{ counterpartyName(escrow) }}</td>
              <td>{{ escrow.amount }} {{ escrow.currency }}</td>
              <td>{{ statusLabels[escrow.status] }}</td>
              <td>
                @for (action of actionsFor(escrow); track action) {
                  <button type="button" (click)="runAction(escrow, action)">
                    {{ actionLabels[action] }}
                  </button>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
})
export class EscrowList implements OnInit {
  protected auth = inject(Auth);
  protected store = inject(EscrowStore);

  protected statusLabels = STATUS_LABELS;
  protected actionLabels = ACTION_LABELS;

  private role = computed(() => this.auth.currentRole());

  ngOnInit(): void {
    this.store.loadAll();
  }

  counterpartyName(escrow: EscrowTransaction): string {
    const myId = this.auth.currentUser()?.id;
    return myId === escrow.buyerId ? escrow.sellerName : escrow.buyerName;
  }

  actionsFor(escrow: EscrowTransaction): EscrowAction[] {
    const role = this.role();
    if (!role) return [];
    return allowedActions(escrow.status, role);
  }

  runAction(escrow: EscrowTransaction, action: EscrowAction): void {
    switch (action) {
      case 'FUND':
        this.store.fund(escrow.id).subscribe();
        break;
      case 'MARK_DELIVERED':
        this.store.markDelivered(escrow.id).subscribe();
        break;
      case 'RELEASE':
        this.store.release(escrow.id).subscribe();
        break;
      case 'CANCEL':
        this.store.cancel(escrow.id).subscribe();
        break;
      case 'RAISE_DISPUTE': {
        const reason = prompt('Reason for dispute:');
        if (reason) this.store.raiseDispute(escrow.id, reason).subscribe();
        break;
      }
      case 'RESOLVE_RELEASE':
        this.store.resolveDispute(escrow.id, 'RELEASE').subscribe();
        break;
      case 'RESOLVE_REFUND':
        this.store.resolveDispute(escrow.id, 'REFUND').subscribe();
        break;
    }
  }
}