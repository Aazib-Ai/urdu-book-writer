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
      {/* Right side in RTL: Book stats & save indicator */}
      <View style={styles.leftMeta}>
        <View style={[styles.saveDot, { backgroundColor: statusColor }]} />
        <Text style={styles.metaText}>
          {saveStatusText} • {'\u2068'}{toUrduDigits(wordCount)}{'\u2069'} الفاظ • {'\u2068'}{toUrduDigits(readingTime)}{'\u2069'} منٹ
        </Text>
      </View>

      {/* Left side in RTL: Page budget & Micro Actions */}
      <View style={styles.rightBudget}>
        <Text style={styles.budgetText}>
          صفحہ {'\u2068'}{toUrduDigits(pageBudget.currentPage || 1)}{'\u2069'} : {'\u2068'}{toUrduDigits(Math.round(pageBudget.fillPercentage))}٪{'\u2069'} ({'\u2068'}{toUrduDigits(pageBudget.remainingLines)}{'\u2069'} سطور باقی)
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

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 4 }}
          style={{ flexShrink: 1 }}
        >
          <TouchableOpacity
            style={styles.microBtn}
            onPress={onAutoFit}
            accessibilityLabel="Auto-fit"
          >
            <Text style={styles.microBtnText}>⚖️ آٹو فٹ</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.microBtn}
            onPress={onInsertPageBreak}
            accessibilityLabel="New page"
          >
            <Text style={styles.microBtnText}>✂️ نیا صفحہ</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.microBtn}
            onPress={onOpenOutline}
            accessibilityLabel="Outline"
          >
            <Text style={styles.microBtnText}>📑 خاکہ</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.microBtn}
            onPress={onToggleViewMode}
            accessibilityLabel="Toggle view mode"
          >
            <Text style={styles.microBtnText}>{viewMode === 'page' ? '📄' : '📝'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F3F7EF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE5D7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftMeta: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
  },
  saveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metaText: {
    fontSize: 10,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  rightBudget: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  budgetText: {
    fontSize: 10,
    color: '#163E2B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  progressBarBg: {
    width: 28,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#DCE5D7',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  microBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  microBtnText: {
    fontSize: 9,
    color: '#163E2B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
});
