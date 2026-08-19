import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { tokens } from '../../../design-system/tokens';
import { useRTL } from '../../../localization/bidi';
import {
  ChapterStats,
  BookStats,
  RangeStats,
  SearchScope,
} from '../models/search-models';

export type StatsScope = SearchScope | 'selection';

export interface StatsPanelProps {
  stats: BookStats | ChapterStats | RangeStats | null;
  scope: StatsScope;
  onScopeChange: (scope: StatsScope) => void;
  hasSelection?: boolean;
  onClose?: () => void;
  isLoading?: boolean;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({
  stats,
  scope,
  onScopeChange,
  hasSelection = false,
  onClose,
  isLoading = false,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const [showRules, setShowRules] = useState(false);

  const isBookStats = (s: BookStats | ChapterStats | RangeStats | null): s is BookStats =>
    Boolean(s && 'chapterBreakdown' in s);

  const getStatValue = (
    s: BookStats | ChapterStats | RangeStats,
    key: 'words' | 'characters' | 'charactersNoSpaces' | 'paragraphs' | 'readingTime'
  ): number => {
    if ('totalWords' in s) {
      switch (key) {
        case 'words':
          return s.totalWords;
        case 'characters':
          return s.totalCharacters;
        case 'charactersNoSpaces':
          return s.totalCharactersWithoutSpaces;
        case 'paragraphs':
          return s.totalParagraphs;
        case 'readingTime':
          return s.estimatedReadingTimeMinutes;
      }
    }
    switch (key) {
      case 'words':
        return s.wordCount;
      case 'characters':
        return s.characterCount;
      case 'charactersNoSpaces':
        return s.characterCountWithoutSpaces;
      case 'paragraphs':
        return s.paragraphCount;
      case 'readingTime':
        return s.readingTimeMinutes;
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      accessible={true}
      accessibilityRole="none"
      accessibilityLabel={t('stats.title')}
    >
      {/* Header */}
      <View style={[styles.headerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={[styles.headerTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
          {t('stats.title')}
        </Text>
        {onClose && (
          <TouchableOpacity
            testID="stats-close-button"
            onPress={onClose}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel={t('actions.close')}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Scope Selector */}
      <View style={[styles.scopeRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <TouchableOpacity
          testID="stats-scope-current-chapter"
          onPress={() => onScopeChange('currentChapter')}
          style={[
            styles.scopeButton,
            scope === 'currentChapter' && styles.scopeButtonActive,
          ]}
          accessibilityRole="button"
          accessibilityState={{ selected: scope === 'currentChapter' }}
          accessibilityLabel={t('stats.currentChapter')}
        >
          <Text
            style={[
              styles.scopeButtonText,
              scope === 'currentChapter' && styles.scopeButtonTextActive,
            ]}
          >
            {t('stats.currentChapter')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="stats-scope-whole-book"
          onPress={() => onScopeChange('wholeBook')}
          style={[
            styles.scopeButton,
            scope === 'wholeBook' && styles.scopeButtonActive,
          ]}
          accessibilityRole="button"
          accessibilityState={{ selected: scope === 'wholeBook' }}
          accessibilityLabel={t('stats.wholeBook')}
        >
          <Text
            style={[
              styles.scopeButtonText,
              scope === 'wholeBook' && styles.scopeButtonTextActive,
            ]}
          >
            {t('stats.wholeBook')}
          </Text>
        </TouchableOpacity>

        {hasSelection && (
          <TouchableOpacity
            testID="stats-scope-selection"
            onPress={() => onScopeChange('selection')}
            style={[
              styles.scopeButton,
              scope === 'selection' && styles.scopeButtonActive,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: scope === 'selection' }}
            accessibilityLabel={t('stats.selection')}
          >
            <Text
              style={[
                styles.scopeButtonText,
                scope === 'selection' && styles.scopeButtonTextActive,
              ]}
            >
              {t('stats.selection')}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Loading State */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={tokens.colors.light.primary} />
          <Text style={styles.loadingText}>{t('stats.loading')}</Text>
        </View>
      )}

      {/* Stats Cards Grid */}
      {!isLoading && stats && (
        <View style={styles.gridContainer}>
          <View style={styles.cardsGrid}>
            <MetricCard
              testID="stat-words"
              label={t('stats.words')}
              value={getStatValue(stats, 'words')}
              isRTL={isRTL}
            />
            <MetricCard
              testID="stat-characters"
              label={t('stats.characters')}
              value={getStatValue(stats, 'characters')}
              isRTL={isRTL}
            />
            <MetricCard
              testID="stat-characters-no-spaces"
              label={t('stats.charactersWithoutSpaces')}
              value={getStatValue(stats, 'charactersNoSpaces')}
              isRTL={isRTL}
            />
            <MetricCard
              testID="stat-paragraphs"
              label={t('stats.paragraphs')}
              value={getStatValue(stats, 'paragraphs')}
              isRTL={isRTL}
            />
            {isBookStats(stats) && (
              <>
                <MetricCard
                  testID="stat-pages"
                  label={t('stats.estimatedPages')}
                  value={stats.estimatedPages}
                  isRTL={isRTL}
                />
                <MetricCard
                  testID="stat-avg-words"
                  label={t('stats.avgWordsPerPage')}
                  value={stats.averageWordsPerPage}
                  isRTL={isRTL}
                />
              </>
            )}
            <MetricCard
              testID="stat-reading-time"
              label={t('stats.readingTime')}
              value={t('stats.readingTimeFormat', {
                minutes: getStatValue(stats, 'readingTime'),
              })}
              isRTL={isRTL}
            />
          </View>

          {/* Chapter Breakdown for Whole Book */}
          {isBookStats(stats) && stats.chapterBreakdown.length > 0 && (
            <View style={styles.breakdownSection}>
              <Text
                style={[
                  styles.breakdownHeading,
                  { textAlign: isRTL ? 'right' : 'left' },
                ]}
              >
                {t('stats.chapterBreakdown')}
              </Text>
              {stats.chapterBreakdown.map((ch, idx) => (
                <View
                  key={ch.nodeId || idx}
                  testID={`chapter-stat-item-${idx}`}
                  style={[
                    styles.chapterStatItem,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
                >
                  <View style={styles.chapterTitleContainer}>
                    <Text
                      style={[
                        styles.chapterTitleText,
                        { textAlign: isRTL ? 'right' : 'left' },
                      ]}
                      numberOfLines={1}
                    >
                      {ch.title || t('stats.chapter')}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.chapterStatsValues,
                      { flexDirection: isRTL ? 'row-reverse' : 'row' },
                    ]}
                  >
                    <Text style={styles.chapterStatsSub}>
                      {ch.wordCount} {t('stats.words')}
                    </Text>
                    <Text style={styles.chapterStatsDot}>•</Text>
                    <Text style={styles.chapterStatsSub}>
                      {t('stats.readingTimeFormat', { minutes: ch.readingTimeMinutes })}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Counting Rules Info Toggle */}
          <TouchableOpacity
            testID="stats-toggle-rules"
            onPress={() => setShowRules(!showRules)}
            style={[styles.rulesToggle, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
            accessibilityRole="button"
            accessibilityState={{ expanded: showRules }}
            accessibilityLabel={t('stats.countingRulesTitle')}
          >
            <Text style={styles.rulesToggleText}>
              {t('stats.countingRulesTitle')} {showRules ? '▲' : '▼'}
            </Text>
          </TouchableOpacity>

          {showRules && (
            <View style={styles.rulesBox} testID="stats-rules-content">
              <Text
                style={[
                  styles.rulesHelpText,
                  { textAlign: isRTL ? 'right' : 'left' },
                ]}
              >
                {t('stats.countingRulesHelp')}
              </Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
};

interface MetricCardProps {
  testID: string;
  label: string;
  value: string | number;
  isRTL: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({
  testID,
  label,
  value,
  isRTL,
}) => (
  <View style={styles.card} testID={testID}>
    <Text
      style={[
        styles.cardValue,
        { textAlign: isRTL ? 'right' : 'left' },
      ]}
    >
      {value}
    </Text>
    <Text
      style={[
        styles.cardLabel,
        { textAlign: isRTL ? 'right' : 'left' },
      ]}
    >
      {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: tokens.colors.light.background,
  },
  contentContainer: {
    padding: tokens.spacing[16],
  },
  headerRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing[16],
  },
  headerTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
  },
  iconButton: {
    minHeight: tokens.layout.touchTarget.min,
    minWidth: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: tokens.colors.light.textSecondary,
  },
  scopeRow: {
    marginBottom: tokens.spacing[16],
    gap: tokens.spacing[8],
  },
  scopeButton: {
    flex: 1,
    minHeight: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    borderRadius: tokens.layout.radius.medium,
    backgroundColor: tokens.colors.light.surface,
    paddingHorizontal: tokens.spacing[8],
  },
  scopeButtonActive: {
    backgroundColor: tokens.colors.light.primary,
    borderColor: tokens.colors.light.primary,
  },
  scopeButtonText: {
    fontSize: tokens.typography.roles.label.fontSize,
    color: tokens.colors.light.text,
    fontWeight: '500',
  },
  scopeButtonTextActive: {
    color: tokens.colors.light.onPrimary,
    fontWeight: 'bold',
  },
  loadingContainer: {
    paddingVertical: tokens.spacing[32],
    alignItems: 'center',
    gap: tokens.spacing[12],
  },
  loadingText: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  gridContainer: {
    gap: tokens.spacing[16],
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing[12],
  },
  card: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: tokens.colors.light.surface,
    padding: tokens.spacing[16],
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    minHeight: 80,
    justifyContent: 'center',
  },
  cardValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
    marginBottom: tokens.spacing[4],
  },
  cardLabel: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
    fontWeight: '500',
  },
  breakdownSection: {
    marginTop: tokens.spacing[8],
    borderTopWidth: 1,
    borderColor: tokens.colors.light.border,
    paddingTop: tokens.spacing[16],
  },
  breakdownHeading: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
    marginBottom: tokens.spacing[12],
  },
  chapterStatItem: {
    backgroundColor: tokens.colors.light.surface,
    padding: tokens.spacing[12],
    borderRadius: tokens.layout.radius.medium,
    marginBottom: tokens.spacing[8],
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  chapterTitleContainer: {
    flex: 1,
  },
  chapterTitleText: {
    fontSize: tokens.typography.roles.body.fontSize,
    fontWeight: '600',
    color: tokens.colors.light.text,
  },
  chapterStatsValues: {
    alignItems: 'center',
    gap: tokens.spacing[8],
  },
  chapterStatsSub: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  chapterStatsDot: {
    color: tokens.colors.light.textSecondary,
    fontSize: 10,
  },
  rulesToggle: {
    minHeight: tokens.layout.touchTarget.min,
    alignItems: 'center',
    paddingVertical: tokens.spacing[8],
  },
  rulesToggleText: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.primary,
    fontWeight: '600',
  },
  rulesBox: {
    backgroundColor: '#FFF8E1',
    padding: tokens.spacing[12],
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: '#FFE082',
  },
  rulesHelpText: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: '#5D4037',
    lineHeight: 20,
  },
});
