import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateEscrowRequest, EscrowTransaction } from '../models/escrow.model';

const API_BASE = '/api/escrows'; // adjust to your backend base URL

@Injectable({ providedIn: 'root' })
export class EscrowApi {
  private http = inject(HttpClient);

  list(): Observable<EscrowTransaction[]> {
    return this.http.get<EscrowTransaction[]>(API_BASE);
  }

  getById(id: string): Observable<EscrowTransaction> {
    return this.http.get<EscrowTransaction>(`${API_BASE}/${id}`);
  }

  create(payload: CreateEscrowRequest): Observable<EscrowTransaction> {
    return this.http.post<EscrowTransaction>(API_BASE, payload);
  }

  fund(id: string): Observable<EscrowTransaction> {
    return this.http.post<EscrowTransaction>(`${API_BASE}/${id}/fund`, {});
  }

  markDelivered(id: string): Observable<EscrowTransaction> {
    return this.http.post<EscrowTransaction>(`${API_BASE}/${id}/deliver`, {});
  }

  release(id: string): Observable<EscrowTransaction> {
    return this.http.post<EscrowTransaction>(`${API_BASE}/${id}/release`, {});
  }

  cancel(id: string): Observable<EscrowTransaction> {
    return this.http.post<EscrowTransaction>(`${API_BASE}/${id}/cancel`, {});
  }

  raiseDispute(id: string, reason: string): Observable<EscrowTransaction> {
    return this.http.post<EscrowTransaction>(`${API_BASE}/${id}/dispute`, { reason });
  }

  resolveDispute(id: string, outcome: 'RELEASE' | 'REFUND'): Observable<EscrowTransaction> {
    return this.http.post<EscrowTransaction>(`${API_BASE}/${id}/resolve`, { outcome });
  }
}