export type PurchaseState = 'unpurchased' | 'purchasing' | 'purchased' | 'restoring' | 'error';

export interface EntitlementResult {
  hasPurchase: boolean;
  offlineGrace: boolean;
}

/**
 * Service to manage the in-app purchase lifecycle.
 * In the future, this will map to Google Play Billing native APIs.
 */
export class PurchaseService {
  private static currentState: PurchaseState = 'unpurchased';

  /**
   * Check if the user has an active entitlement (purchased).
   * Supports offline grace period if verification fails due to network.
   */
  static async checkEntitlement(): Promise<EntitlementResult> {
    // In a real implementation, we would query the billing client.
    // If the query fails due to no network, we allow offline grace (assuming they might have bought it).
    // For now, we simulate returning true for offline grace.
    return {
      hasPurchase: this.currentState === 'purchased',
      offlineGrace: true, // Always true to never lock out users from local manuscripts
    };
  }

  /**
   * Initiate a new purchase flow.
   */
  static async initiatePurchase(): Promise<boolean> {
    this.currentState = 'purchasing';
    try {
      // Simulate native billing flow
      await new Promise((resolve) => setTimeout(resolve, 500));
      this.currentState = 'purchased';
      return true;
    } catch {
      this.currentState = 'error';
      return false;
    }
  }

  /**
   * Restore a previous purchase on a new device.
   */
  static async restorePurchase(): Promise<boolean> {
    this.currentState = 'restoring';
    try {
      // Simulate restore flow
      await new Promise((resolve) => setTimeout(resolve, 500));
      // Pretend they had a purchase
      this.currentState = 'purchased';
      return true;
    } catch {
      this.currentState = 'error';
      return false;
    }
  }

  static getState(): PurchaseState {
    return this.currentState;
  }
}
