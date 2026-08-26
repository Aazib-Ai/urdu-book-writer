import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { toUrduDigits } from '../../../utils/numerals';
import { PageBudgetResult } from '../services/page-budget';

export interface PageBudgetBarProps {
  pageBudget: PageBudgetResult;
  onInsertPageBreak: () => void;
  onAutoFit: () => void;
  onOpenOutline: () => void;
  viewMode: 'continuous' | 'page';
  onToggleViewMode: () => void;
  saveStatusText?: string;
  wordCount?: number;
  readingTime?: number;
}

export const PageBudgetBar: React.FC<PageBudgetBarProps> = ({
  pageBudget,
  onInsertPageBreak,
  onAutoFit,
  onOpenOutline,
  viewMode,
  onToggleViewMode,
  saveStatusText = 'محفوظ ہے',
  wordCount = 0,
  readingTime = 1,
}) => {
  const getStatusColor = () => {
    if (pageBudget.fillPercentage > 100) return '#DC2626';
    if (pageBudget.fillPercentage >= 85) return '#D97706';
    return '#163E2B';
  };

  const statusColor = getStatusColor();

  return (
    <View style={styles.container}>
      <View style={styles.leftArea}>
        <View style={styles.metaSection}>
          <View style={[styles.saveDot, { backgroundColor: statusColor }]} />
          <Text style={styles.metaText}>
            {`${saveStatusText} • \u2068${toUrduDigits(wordCount)}\u2069 الفاظ`}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.budgetProgressSection}>
          <Text style={styles.budgetText}>
            {`صفحہ \u2068${toUrduDigits(pageBudget.currentPage || 1)}\u2069: \u2068${toUrduDigits(Math.round(pageBudget.fillPercentage))}٪\u2069`}
          </Text>

          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                {
                  backgroundColor: statusColor,
                  width: `${Math.min(100, pageBudget.fillPercentage)}%`,
                },
              ]}
            />
          </View>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.actionsScrollContent}
        style={styles.actionsScroll}
      >
        <TouchableOpacity style={styles.microBtn} onPress={onAutoFit} accessibilityLabel="Auto-fit">
          <Text style={styles.microBtnText}>⚖️ آٹو فٹ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.microBtn} onPress={onInsertPageBreak} accessibilityLabel="New page">
          <Text style={styles.microBtnText}>✂️ نیا صفحہ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.microBtn} onPress={onOpenOutline} accessibilityLabel="Outline">
          <Text style={styles.microBtnText}>📑 خاکہ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.microBtn} onPress={onToggleViewMode} accessibilityLabel="Toggle view mode">
          <Text style={styles.microBtnText}>{viewMode === 'page' ? '📝' : '📄'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FAFBF7',
    borderBottomWidth: 1,
    borderBottomColor: '#E8ECE6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  leftArea: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  metaSection: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    flexShrink: 0,
  },
  saveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metaText: {
    fontSize: 11,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  divider: {
    width: 1,
    height: 12,
    backgroundColor: '#DCE5D7',
  },
  budgetProgressSection: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  budgetText: {
    fontSize: 11,
    color: '#163E2B',
    fontWeight: '600',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  progressBarBg: {
    width: 32,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#E8ECE6',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2.5,
  },
  actionsScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  actionsScrollContent: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 4,
  },
  microBtn: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  microBtnText: {
    fontSize: 10,
    color: '#163E2B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
});
