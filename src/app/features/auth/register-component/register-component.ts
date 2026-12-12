import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/auth/auth';
import { UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2>Register</h2>

    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <div>
        <label for="fullName">Full name</label>
        <input id="fullName" type="text" formControlName="fullName" />
      </div>

      <div>
        <label for="email">Email</label>
        <input id="email" type="email" formControlName="email" />
      </div>

      <div>
        <label for="password">Password</label>
        <input id="password" type="password" formControlName="password" />
      </div>

      <div>
        <label for="role">I am a</label>
        <select id="role" formControlName="role">
          <option value="BUYER">Buyer</option>
          <option value="SELLER">Seller</option>
        </select>
      </div>

      <button type="submit" [disabled]="form.invalid || loading()">
        {{ loading() ? 'Creating account...' : 'Register' }}
      </button>

      @if (errorMessage()) {
        <p>{{ errorMessage() }}</p>
      }
    </form>

    <p>Already have an account? <a routerLink="/login">Login</a></p>
  `,
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private router = inject(Router);

  loading = signal(false);
  errorMessage = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['BUYER' as UserRole, Validators.required],
  });

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.errorMessage.set(null);

    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message ?? 'Registration failed.');
      },
    });
  }
}