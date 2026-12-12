
import { EscrowAction, EscrowStatus } from "../models/escrow.model";
import { UserRole } from "../models/user.model";


/**
 * Given the current status of an escrow and the viewing user's role,
 * returns the actions that role is allowed to take right now.
 *
 * This is the single source of truth for action-gating in the UI.
 * Components should never hardcode "if status is X show button Y" —
 * they call this and render whatever comes back. Keeping it here (and
 * pure/side-effect-free) also makes it trivial to unit test on its own.
 */
export function allowedActions(status: EscrowStatus, role: UserRole): EscrowAction[] {
  switch (status) {
    case 'CREATED':
      return role === 'BUYER' ? ['FUND', 'CANCEL'] : [];

    case 'FUNDED':
      return role === 'SELLER' ? ['MARK_DELIVERED'] : role === 'BUYER' ? ['RAISE_DISPUTE'] : [];

    case 'DELIVERED':
      if (role === 'BUYER') return ['RELEASE', 'RAISE_DISPUTE'];
      return [];

    case 'DISPUTED':
      return role === 'ARBITRATOR' ? ['RESOLVE_RELEASE', 'RESOLVE_REFUND'] : [];

    case 'RELEASED':
    case 'REFUNDED':
    case 'CANCELLED':
      return []; // terminal states — nothing left to do

    default:
      return [];
  }
}

// Human-readable labels for buttons/badges, kept next to the logic
// that produces the actions so they can't drift out of sync.
export const ACTION_LABELS: Record<EscrowAction, string> = {
  FUND: 'Fund escrow',
  MARK_DELIVERED: 'Mark delivered',
  RELEASE: 'Release funds',
  RAISE_DISPUTE: 'Raise dispute',
  RESOLVE_RELEASE: 'Resolve: release to seller',
  RESOLVE_REFUND: 'Resolve: refund buyer',
  CANCEL: 'Cancel',
};

export const STATUS_LABELS: Record<EscrowStatus, string> = {
  CREATED: 'Created',
  FUNDED: 'Funded',
  DELIVERED: 'Delivered',
  RELEASED: 'Released',
  DISPUTED: 'Disputed',
  REFUNDED: 'Refunded',
  CANCELLED: 'Cancelled',
};