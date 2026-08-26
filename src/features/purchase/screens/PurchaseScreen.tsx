import React, { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../design-system/components/Button';
import { PurchaseService, PurchaseState } from '../services/purchase-service';
import { tokens } from '../../../design-system/tokens';
import { useRTL } from '../../../localization/bidi';

export const PurchaseScreen = () => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const [purchaseState, setPurchaseState] = useState<PurchaseState>(PurchaseService.getState());

  const handlePurchase = async () => {
    setPurchaseState('purchasing');
    const success = await PurchaseService.initiatePurchase();
    if (success) {
      setPurchaseState('purchased');
      Alert.alert(t('purchase.successTitle'), t('purchase.successMessage'));
    } else {
      setPurchaseState('error');
      Alert.alert(t('purchase.errorTitle'), t('purchase.errorMessage'));
    }
  };

  const handleRestore = async () => {
    setPurchaseState('restoring');
    const success = await PurchaseService.restorePurchase();
    if (success) {
      setPurchaseState('purchased');
      Alert.alert(t('purchase.restoreSuccessTitle'), t('purchase.restoreSuccessMessage'));
    } else {
      setPurchaseState('error');
      Alert.alert(t('purchase.errorTitle'), t('purchase.errorMessage'));
    }
  };

  const textAlign = isRTL ? 'right' : 'left';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { textAlign }]} accessibilityRole="header">
        {t('purchase.title', 'Unlock Full Features')}
      </Text>

      <View style={styles.valueProps}>
        <Text style={[styles.description, { textAlign }]}>
          {t(
            'purchase.description',
            'Get the complete Urdu Book Writer experience with a one-time purchase.',
          )}
        </Text>
        <Text style={[styles.bullet, { textAlign }]}>
          • {t('purchase.feature1', 'No subscriptions')}
        </Text>
        <Text style={[styles.bullet, { textAlign }]}>
          • {t('purchase.feature2', 'No account required')}
        </Text>
        <Text style={[styles.bullet, { textAlign }]}>
          • {t('purchase.feature3', 'Full offline capabilities')}
        </Text>
      </View>

      <Text style={[styles.price, { textAlign }]}>{t('purchase.price', 'Rs 2,500 / $9.99')}</Text>

      {purchaseState === 'purchasing' || purchaseState === 'restoring' ? (
        <ActivityIndicator size="large" color={tokens.colors.light.primary} style={styles.loader} />
      ) : purchaseState === 'purchased' ? (
        <Text style={[styles.successText, { textAlign }]}>
          {t('purchase.alreadyOwned', 'You already own this app.')}
        </Text>
      ) : (
        <>
          <Button
            label={t('purchase.buyButton', 'Buy Now')}
            onPress={handlePurchase}
            accessibilityHint={t('purchase.buyHint', 'Initiates the purchase flow')}
          />
          <View style={styles.spacer} />
          <Button
            variant="secondary"
            label={t('purchase.restoreButton', 'Restore Purchase')}
            onPress={handleRestore}
            accessibilityHint={t('purchase.restoreHint', 'Restores a previous purchase')}
          />
        </>
      )}

      <Text style={[styles.privacy, { textAlign }]}>
        {t(
          'purchase.privacyAssurance',
          'Your manuscripts are saved locally. You will never be locked out of your files.',
        )}
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.light.background,
  },
  content: {
    padding: tokens.spacing[24],
    justifyContent: 'center',
    flexGrow: 1,
  },
  title: {
    fontSize: tokens.typography.roles.heading1.fontSize,
    fontWeight: 'bold',
    marginBottom: tokens.spacing[16],
    color: tokens.colors.light.text,
  },
  valueProps: {
    marginBottom: tokens.spacing[32],
  },
  description: {
    fontSize: tokens.typography.roles.body.fontSize,
    marginBottom: tokens.spacing[16],
    color: tokens.colors.light.text,
  },
  bullet: {
    fontSize: tokens.typography.roles.body.fontSize,
    marginBottom: tokens.spacing[8],
    color: tokens.colors.light.textSecondary,
  },
  price: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    marginBottom: tokens.spacing[32],
    color: tokens.colors.light.primary,
  },
  loader: {
    marginVertical: tokens.spacing[32],
  },
  successText: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    color: 'green',
    marginVertical: tokens.spacing[24],
  },
  spacer: {
    height: tokens.spacing[16],
  },
  privacy: {
    marginTop: tokens.spacing[48],
    fontSize: 12,
    color: tokens.colors.light.textSecondary,
  },
});
