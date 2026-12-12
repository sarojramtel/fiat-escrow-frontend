import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EscrowStore } from '../../../core/escrow/escrow-store';

@Component({
  selector: 'app-escrow-create',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2>New escrow</h2>

    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <div>
        <label for="sellerEmail">Seller email</label>
        <input id="sellerEmail" type="email" formControlName="sellerEmail" />
      </div>

      <div>
        <label for="amount">Amount</label>
        <input id="amount" type="number" step="0.01" min="0.01" formControlName="amount" />
      </div>

      <div>
        <label for="currency">Currency</label>
        <select id="currency" formControlName="currency">
          <option value="NPR">NPR</option>
          <option value="USD">USD</option>
        </select>
      </div>

      <div>
        <label for="description">Description</label>
        <textarea id="description" formControlName="description"></textarea>
      </div>

      <button type="submit" [disabled]="form.invalid || submitting()">
        {{ submitting() ? 'Creating...' : 'Create escrow' }}
      </button>

      @if (errorMessage()) {
        <p>{{ errorMessage() }}</p>
      }
    </form>

    <p><a routerLink="/dashboard">Back to dashboard</a></p>
  `,
})
export class EscrowCreate {
  private fb = inject(FormBuilder);
  private store = inject(EscrowStore);
  private router = inject(Router);

  submitting = signal(false);
  errorMessage = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    sellerEmail: ['', [Validators.required, Validators.email]],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    currency: ['NPR', Validators.required],
    description: ['', Validators.required],
  });

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting.set(true);
    this.errorMessage.set(null);

    this.store.create(this.form.getRawValue()).subscribe({
      next: (created) => {
        this.submitting.set(false);
        this.router.navigate(['/escrows', created.id]);
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(err?.error?.message ?? 'Could not create escrow.');
      },
    });
  }
}