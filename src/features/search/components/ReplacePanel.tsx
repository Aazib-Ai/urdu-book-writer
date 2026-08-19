import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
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

export interface ReplacePanelProps {
  query: string;
  onQueryChange: (query: string) => void;
  replacementText: string;
  onReplacementTextChange: (text: string) => void;
  options: SearchOptions;
  onOptionsChange: (options: SearchOptions) => void;
  scope: SearchScope;
  onScopeChange: (scope: SearchScope) => void;
  results: SearchResult[];
  currentIndex: number;
  onSelectResult: (index: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  onReplaceCurrent: () => void;
  onReplaceAll: () => void;
  onClose?: () => void;
  isLoading?: boolean;
  statusMessage?: string | null;
}

export const ReplacePanel: React.FC<ReplacePanelProps> = ({
  query,
  onQueryChange,
  replacementText,
  onReplacementTextChange,
  options,
  onOptionsChange,
  scope,
  onScopeChange,
  results,
  currentIndex,
  onSelectResult,
  onNext,
  onPrevious,
  onReplaceCurrent,
  onReplaceAll,
  onClose,
  isLoading = false,
  statusMessage = null,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const [showOptions, setShowOptions] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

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

  const handleTriggerReplaceAll = () => {
    if (!hasResults) return;
    setShowConfirmModal(true);
  };

  const handleConfirmReplaceAll = () => {
    setShowConfirmModal(false);
    onReplaceAll();
  };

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
            testID="replace-close-button"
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
          testID="replace-scope-current-chapter"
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
          testID="replace-scope-whole-book"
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
      <View style={styles.inputContainer}>
        <TextInput
          testID="replace-search-input"
          value={query}
          onChangeText={onQueryChange}
          placeholder={t('search.searchPlaceholder')}
          placeholderTextColor={tokens.colors.light.textSecondary}
          style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }]}
          accessibilityLabel={t('search.searchPlaceholder')}
        />
        {query.length > 0 && (
          <TouchableOpacity
            testID="replace-search-clear-button"
            onPress={() => onQueryChange('')}
            style={styles.clearButton}
            accessibilityRole="button"
            accessibilityLabel={t('search.clear')}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Replace Input Box */}
      <View style={styles.inputContainer}>
        <TextInput
          testID="replace-replacement-input"
          value={replacementText}
          onChangeText={onReplacementTextChange}
          placeholder={t('search.replacePlaceholder')}
          placeholderTextColor={tokens.colors.light.textSecondary}
          style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }]}
          accessibilityLabel={t('search.replacePlaceholder')}
        />
        {replacementText.length > 0 && (
          <TouchableOpacity
            testID="replace-replacement-clear-button"
            onPress={() => onReplacementTextChange('')}
            style={styles.clearButton}
            accessibilityRole="button"
            accessibilityLabel={t('search.clear')}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Action Buttons: Replace & Replace All */}
      <View style={[styles.actionButtonsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <TouchableOpacity
          testID="replace-current-button"
          onPress={onReplaceCurrent}
          disabled={!hasResults}
          style={[
            styles.actionButton,
            styles.replaceSingleButton,
            !hasResults && styles.buttonDisabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('search.replace')}
          accessibilityState={{ disabled: !hasResults }}
        >
          <Text
            style={[
              styles.actionButtonText,
              styles.replaceSingleButtonText,
              !hasResults && styles.buttonTextDisabled,
            ]}
          >
            {t('search.replace')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="replace-all-button"
          onPress={handleTriggerReplaceAll}
          disabled={!hasResults}
          style={[
            styles.actionButton,
            styles.replaceAllButton,
            !hasResults && styles.buttonDisabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('search.replaceAll')}
          accessibilityState={{ disabled: !hasResults }}
        >
          <Text
            style={[
              styles.actionButtonText,
              styles.replaceAllButtonText,
              !hasResults && styles.buttonTextDisabled,
            ]}
          >
            {t('search.replaceAll')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Status and Navigation Row */}
      <View style={[styles.controlsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={styles.matchCountContainer}>
          {isLoading ? (
            <ActivityIndicator size="small" color={tokens.colors.light.primary} />
          ) : (
            <Text
              testID="replace-match-count"
              style={[styles.matchCountText, { textAlign: isRTL ? 'right' : 'left' }]}
            >
              {matchDisplay}
            </Text>
          )}
        </View>

        <View style={[styles.navButtonsGroup, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <TouchableOpacity
            testID="replace-prev-button"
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
            testID="replace-next-button"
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

      {/* Feedback Message */}
      {statusMessage && (
        <View style={styles.statusBanner}>
          <Text style={[styles.statusBannerText, { textAlign: isRTL ? 'right' : 'left' }]}>
            {statusMessage}
          </Text>
        </View>
      )}

      {/* Options Toggle */}
      <TouchableOpacity
        testID="replace-toggle-options"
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
            testID="replace-option-diacritics"
            label={t('search.diacritics')}
            checked={options.normalizeDiacritics ?? true}
            onToggle={() => toggleOption('normalizeDiacritics')}
            isRTL={isRTL}
          />
          <OptionRow
            testID="replace-option-variants"
            label={t('search.variants')}
            checked={options.normalizeVariants ?? true}
            onToggle={() => toggleOption('normalizeVariants')}
            isRTL={isRTL}
          />
          <OptionRow
            testID="replace-option-digits"
            label={t('search.digits')}
            checked={options.normalizeDigits ?? true}
            onToggle={() => toggleOption('normalizeDigits')}
            isRTL={isRTL}
          />
          <OptionRow
            testID="replace-option-match-case"
            label={t('search.matchCase')}
            checked={options.caseSensitive ?? false}
            onToggle={() => toggleOption('caseSensitive')}
            isRTL={isRTL}
          />
          <OptionRow
            testID="replace-option-whole-word"
            label={t('search.wholeWord')}
            checked={options.wholeWord ?? false}
            onToggle={() => toggleOption('wholeWord')}
            isRTL={isRTL}
          />
        </View>
      )}

      {/* Search Results Preview List */}
      {hasResults && (
        <ScrollView style={styles.resultsList} testID="replace-results-list">
          {results.map((result, idx) => (
            <TouchableOpacity
              key={result.id}
              testID={`replace-result-item-${idx}`}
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

      {/* Confirmation Modal for Replace All */}
      <Modal
        visible={showConfirmModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={styles.modalCard}
            accessible={true}
            accessibilityRole="alert"
            accessibilityLabel={t('search.confirmReplaceAllTitle')}
          >
            <Text style={[styles.modalTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('search.confirmReplaceAllTitle')}
            </Text>
            <Text style={[styles.modalMessage, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('search.confirmReplaceAllMessage', {
                count: results.length,
                replacement: replacementText,
              })}
            </Text>

            <View style={[styles.modalButtonsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <TouchableOpacity
                testID="confirm-replace-all-cancel"
                onPress={() => setShowConfirmModal(false)}
                style={[styles.modalButton, styles.modalCancelButton]}
                accessibilityRole="button"
                accessibilityLabel={t('actions.cancel')}
              >
                <Text style={styles.modalCancelButtonText}>{t('actions.cancel')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                testID="confirm-replace-all-proceed"
                onPress={handleConfirmReplaceAll}
                style={[styles.modalButton, styles.modalConfirmButton]}
                accessibilityRole="button"
                accessibilityLabel={t('actions.confirm')}
              >
                <Text style={styles.modalConfirmButtonText}>{t('actions.confirm')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  inputContainer: {
    position: 'relative',
    justifyContent: 'center',
    marginBottom: tokens.spacing[8],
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
  actionButtonsRow: {
    marginVertical: tokens.spacing[8],
    gap: tokens.spacing[8],
  },
  actionButton: {
    flex: 1,
    minHeight: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: tokens.layout.radius.medium,
    paddingHorizontal: tokens.spacing[12],
  },
  replaceSingleButton: {
    backgroundColor: tokens.colors.light.surface,
    borderWidth: 1,
    borderColor: tokens.colors.light.primary,
  },
  replaceSingleButtonText: {
    color: tokens.colors.light.primary,
    fontWeight: '600',
  },
  replaceAllButton: {
    backgroundColor: tokens.colors.light.primary,
  },
  replaceAllButtonText: {
    color: tokens.colors.light.onPrimary,
    fontWeight: 'bold',
  },
  actionButtonText: {
    fontSize: tokens.typography.roles.label.fontSize,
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
  statusBanner: {
    backgroundColor: '#E8F5E9',
    padding: tokens.spacing[8],
    borderRadius: tokens.layout.radius.small,
    marginBottom: tokens.spacing[8],
  },
  statusBannerText: {
    color: '#2E7D32',
    fontSize: tokens.typography.roles.caption.fontSize,
    fontWeight: '500',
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
    maxHeight: 180,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[24],
  },
  modalCard: {
    backgroundColor: tokens.colors.light.background,
    borderRadius: tokens.layout.radius.large,
    padding: tokens.spacing[20],
    width: '100%',
    maxWidth: 400,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
    marginBottom: tokens.spacing[8],
  },
  modalMessage: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.textSecondary,
    marginBottom: tokens.spacing[20],
    lineHeight: 22,
  },
  modalButtonsRow: {
    justifyContent: 'flex-end',
    gap: tokens.spacing[12],
  },
  modalButton: {
    minHeight: tokens.layout.touchTarget.min,
    minWidth: 90,
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.layout.radius.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelButton: {
    backgroundColor: tokens.colors.light.surface,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  modalCancelButtonText: {
    color: tokens.colors.light.text,
    fontWeight: '500',
  },
  modalConfirmButton: {
    backgroundColor: tokens.colors.light.primary,
  },
  modalConfirmButtonText: {
    color: tokens.colors.light.onPrimary,
    fontWeight: 'bold',
  },
});
