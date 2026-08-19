import { PurchaseService } from '../services/purchase-service';

describe('PurchaseService', () => {
  it('starts in unpurchased state', () => {
    // Reset state via a hack for testing or ensure it's unpurchased initially
    expect(PurchaseService.getState()).toBe('unpurchased');
  });

  it('allows offline grace period', async () => {
    const result = await PurchaseService.checkEntitlement();
    expect(result.offlineGrace).toBe(true);
  });

  it('transitions to purchased upon successful initiation', async () => {
    const success = await PurchaseService.initiatePurchase();
    expect(success).toBe(true);
    expect(PurchaseService.getState()).toBe('purchased');
  });

  it('transitions to purchased upon successful restore', async () => {
    const success = await PurchaseService.restorePurchase();
    expect(success).toBe(true);
    expect(PurchaseService.getState()).toBe('purchased');
  });
});
