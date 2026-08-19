import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { tokens } from '../../../design-system/tokens';
import { useRTL } from '../../../localization/bidi';
import {
  SearchResult,
  SearchOptions,
  SearchScope,
} from '../models/search-models';

export interface SearchPanelProps {
  query: string;
  onQueryChange: (query: string) => void;
  options: SearchOptions;
  onOptionsChange: (options: SearchOptions) => void;
  scope: SearchScope;
  onScopeChange: (scope: SearchScope) => void;
  results: SearchResult[];
  currentIndex: number;
  onSelectResult: (index: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  onClose?: () => void;
  isLoading?: boolean;
}

export const SearchPanel: React.FC<SearchPanelProps> = ({
  query,
  onQueryChange,
  options,
  onOptionsChange,
  scope,
  onScopeChange,
  results,
  currentIndex,
  onSelectResult,
  onNext,
  onPrevious,
  onClose,
  isLoading = false,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const [showOptions, setShowOptions] = useState(false);

  const toggleOption = (key: keyof SearchOptions) => {
    onOptionsChange({
      ...options,
      [key]: !options[key],
    });
  };

  const hasResults = results.length > 0;
  const matchDisplay = hasResults
    ? t('search.matchCount', { current: currentIndex + 1, total: results.length })
    : query.trim() !== ''
    ? t('search.noMatches')
    : '';

  return (
    <View
      style={styles.container}
      accessible={true}
      accessibilityRole="none"
      accessibilityLabel={t('search.title')}
    >
      {/* Header */}
      <View style={[styles.headerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={[styles.headerTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
          {t('search.title')}
        </Text>
        {onClose && (
          <TouchableOpacity
            testID="search-close-button"
            onPress={onClose}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel={t('search.close')}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Scope Selector */}
      <View style={[styles.scopeRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <TouchableOpacity
          testID="scope-current-chapter"
          onPress={() => onScopeChange('currentChapter')}
          style={[
            styles.scopeButton,
            scope === 'currentChapter' && styles.scopeButtonActive,
          ]}
          accessibilityRole="button"
          accessibilityState={{ selected: scope === 'currentChapter' }}
          accessibilityLabel={t('search.currentChapter')}
        >
          <Text
            style={[
              styles.scopeButtonText,
              scope === 'currentChapter' && styles.scopeButtonTextActive,
            ]}
          >
            {t('search.currentChapter')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="scope-whole-book"
          onPress={() => onScopeChange('wholeBook')}
          style={[
            styles.scopeButton,
            scope === 'wholeBook' && styles.scopeButtonActive,
          ]}
          accessibilityRole="button"
          accessibilityState={{ selected: scope === 'wholeBook' }}
          accessibilityLabel={t('search.wholeBook')}
        >
          <Text
            style={[
              styles.scopeButtonText,
              scope === 'wholeBook' && styles.scopeButtonTextActive,
            ]}
          >
            {t('search.wholeBook')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Input Box */}
      <View style={styles.searchBarContainer}>
        <TextInput
          testID="search-input"
          value={query}
          onChangeText={onQueryChange}
          placeholder={t('search.searchPlaceholder')}
          placeholderTextColor={tokens.colors.light.textSecondary}
          style={[
            styles.input,
            { textAlign: isRTL ? 'right' : 'left' },
          ]}
          accessibilityLabel={t('search.searchPlaceholder')}
        />
        {query.length > 0 && (
          <TouchableOpacity
            testID="search-clear-button"
            onPress={() => onQueryChange('')}
            style={styles.clearButton}
            accessibilityRole="button"
            accessibilityLabel={t('search.clear')}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Status and Navigation Row */}
      <View style={[styles.controlsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={styles.matchCountContainer}>
          {isLoading ? (
            <ActivityIndicator size="small" color={tokens.colors.light.primary} />
          ) : (
            <Text
              testID="search-match-count"
              style={[styles.matchCountText, { textAlign: isRTL ? 'right' : 'left' }]}
            >
              {matchDisplay}
            </Text>
          )}
        </View>

        <View style={[styles.navButtonsGroup, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <TouchableOpacity
            testID="search-prev-button"
            onPress={onPrevious}
            disabled={!hasResults}
            style={[styles.navButton, !hasResults && styles.buttonDisabled]}
            accessibilityRole="button"
            accessibilityLabel={t('search.previous')}
            accessibilityState={{ disabled: !hasResults }}
          >
            <Text style={[styles.navButtonText, !hasResults && styles.buttonTextDisabled]}>
              {isRTL ? '▶' : '◀'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            testID="search-next-button"
            onPress={onNext}
            disabled={!hasResults}
            style={[styles.navButton, !hasResults && styles.buttonDisabled]}
            accessibilityRole="button"
            accessibilityLabel={t('search.next')}
            accessibilityState={{ disabled: !hasResults }}
          >
            <Text style={[styles.navButtonText, !hasResults && styles.buttonTextDisabled]}>
              {isRTL ? '◀' : '▶'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Options Toggle */}
      <TouchableOpacity
        testID="search-toggle-options"
        onPress={() => setShowOptions(!showOptions)}
        style={[styles.optionsToggle, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
        accessibilityRole="button"
        accessibilityState={{ expanded: showOptions }}
        accessibilityLabel={t('search.options')}
      >
        <Text style={styles.optionsToggleText}>
          {t('search.options')} {showOptions ? '▲' : '▼'}
        </Text>
      </TouchableOpacity>

      {/* Expandable Options */}
      {showOptions && (
        <View style={styles.optionsContainer}>
          <OptionRow
            testID="option-diacritics"
            label={t('search.diacritics')}
            checked={options.normalizeDiacritics ?? true}
            onToggle={() => toggleOption('normalizeDiacritics')}
            isRTL={isRTL}
          />
          <OptionRow
            testID="option-variants"
            label={t('search.variants')}
            checked={options.normalizeVariants ?? true}
            onToggle={() => toggleOption('normalizeVariants')}
            isRTL={isRTL}
          />
          <OptionRow
            testID="option-digits"
            label={t('search.digits')}
            checked={options.normalizeDigits ?? true}
            onToggle={() => toggleOption('normalizeDigits')}
            isRTL={isRTL}
          />
          <OptionRow
            testID="option-match-case"
            label={t('search.matchCase')}
            checked={options.caseSensitive ?? false}
            onToggle={() => toggleOption('caseSensitive')}
            isRTL={isRTL}
          />
          <OptionRow
            testID="option-whole-word"
            label={t('search.wholeWord')}
            checked={options.wholeWord ?? false}
            onToggle={() => toggleOption('wholeWord')}
            isRTL={isRTL}
          />
        </View>
      )}

      {/* Search Results Preview List */}
      {hasResults && (
        <ScrollView style={styles.resultsList} testID="search-results-list">
          {results.map((result, idx) => (
            <TouchableOpacity
              key={result.id}
              testID={`search-result-item-${idx}`}
              onPress={() => onSelectResult(idx)}
              style={[
                styles.resultItem,
                idx === currentIndex && styles.resultItemActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: idx === currentIndex }}
              accessibilityLabel={`${result.chapterTitle ?? ''} ${result.matchedText}`}
            >
              {result.chapterTitle && (
                <Text style={[styles.resultChapter, { textAlign: isRTL ? 'right' : 'left' }]}>
                  {result.chapterTitle}
                </Text>
              )}
              <Text
                style={[styles.resultSnippet, { textAlign: isRTL ? 'right' : 'left' }]}
                numberOfLines={2}
              >
                <Text>{result.previewContext.before}</Text>
                <Text style={styles.highlightedMatch}>{result.previewContext.match}</Text>
                <Text>{result.previewContext.after}</Text>
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

interface OptionRowProps {
  testID: string;
  label: string;
  checked: boolean;
  onToggle: () => void;
  isRTL: boolean;
}

const OptionRow: React.FC<OptionRowProps> = ({
  testID,
  label,
  checked,
  onToggle,
  isRTL,
}) => (
  <TouchableOpacity
    testID={testID}
    onPress={onToggle}
    style={[styles.optionRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
    accessibilityRole="checkbox"
    accessibilityState={{ checked }}
    accessibilityLabel={label}
  >
    <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
      {checked && <Text style={styles.checkmark}>✓</Text>}
    </View>
    <Text style={[styles.optionLabel, { textAlign: isRTL ? 'right' : 'left' }]}>
      {label}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: tokens.colors.light.background,
    borderBottomWidth: 1,
    borderColor: tokens.colors.light.border,
    padding: tokens.spacing[16],
  },
  headerRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing[12],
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
    marginBottom: tokens.spacing[12],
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
  searchBarContainer: {
    position: 'relative',
    justifyContent: 'center',
    marginBottom: tokens.spacing[12],
  },
  input: {
    minHeight: tokens.layout.touchTarget.min,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    borderRadius: tokens.layout.radius.medium,
    paddingHorizontal: tokens.spacing[12],
    paddingRight: 40,
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.text,
    backgroundColor: tokens.colors.light.background,
  },
  clearButton: {
    position: 'absolute',
    right: 8,
    minHeight: tokens.layout.touchTarget.min,
    minWidth: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 14,
    color: tokens.colors.light.textSecondary,
  },
  controlsRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing[8],
  },
  matchCountContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  matchCountText: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
    fontWeight: '500',
  },
  navButtonsGroup: {
    gap: tokens.spacing[8],
  },
  navButton: {
    minHeight: tokens.layout.touchTarget.min,
    minWidth: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: tokens.colors.light.surface,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    borderRadius: tokens.layout.radius.medium,
    paddingHorizontal: tokens.spacing[12],
  },
  navButtonText: {
    fontSize: 16,
    color: tokens.colors.light.primary,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonTextDisabled: {
    color: tokens.colors.light.textSecondary,
  },
  optionsToggle: {
    minHeight: tokens.layout.touchTarget.min,
    alignItems: 'center',
    paddingVertical: tokens.spacing[4],
  },
  optionsToggleText: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.primary,
    fontWeight: '600',
  },
  optionsContainer: {
    backgroundColor: tokens.colors.light.surface,
    padding: tokens.spacing[12],
    borderRadius: tokens.layout.radius.medium,
    marginTop: tokens.spacing[4],
    marginBottom: tokens.spacing[8],
    gap: tokens.spacing[8],
  },
  optionRow: {
    alignItems: 'center',
    minHeight: tokens.layout.touchTarget.min,
    gap: tokens.spacing[8],
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: tokens.colors.light.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: tokens.colors.light.background,
  },
  checkboxChecked: {
    backgroundColor: tokens.colors.light.primary,
    borderColor: tokens.colors.light.primary,
  },
  checkmark: {
    color: tokens.colors.light.onPrimary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  optionLabel: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.text,
    flex: 1,
  },
  resultsList: {
    maxHeight: 200,
    marginTop: tokens.spacing[8],
    borderTopWidth: 1,
    borderColor: tokens.colors.light.border,
    paddingTop: tokens.spacing[8],
  },
  resultItem: {
    padding: tokens.spacing[12],
    borderRadius: tokens.layout.radius.medium,
    marginBottom: tokens.spacing[8],
    backgroundColor: tokens.colors.light.surface,
    minHeight: tokens.layout.touchTarget.min,
  },
  resultItemActive: {
    backgroundColor: '#E3F2FD',
    borderWidth: 1,
    borderColor: tokens.colors.light.primary,
  },
  resultChapter: {
    fontSize: 11,
    color: tokens.colors.light.primary,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  resultSnippet: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.text,
    lineHeight: 22,
  },
  highlightedMatch: {
    backgroundColor: '#FFF59D',
    fontWeight: 'bold',
    color: '#D84315',
  },
});
