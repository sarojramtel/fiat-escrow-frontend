export type EscrowStatus =
  | 'CREATED'
  | 'FUNDED'
  | 'DELIVERED'
  | 'RELEASED'
  | 'DISPUTED'
  | 'REFUNDED'
  | 'CANCELLED';

export interface EscrowTransaction {
  id: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  amount: number;
  currency: string;
  description: string;
  status: EscrowStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEscrowRequest {
  sellerEmail: string;
  amount: number;
  currency: string;
  description: string;
}

export type EscrowAction =
  | 'FUND'
  | 'MARK_DELIVERED'
  | 'RELEASE'
  | 'RAISE_DISPUTE'
  | 'RESOLVE_RELEASE'
  | 'RESOLVE_REFUND'
  | 'CANCEL';