import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { AutoWritingModal } from '../AutoWritingModal';
import { AutoWritingService } from '../../services/autowriting-service';
import { DiacriticsService } from '../../services/diacritics-service';

describe('AutoWritingModal', () => {
  const defaultProps = {
    visible: true,
    onClose: jest.fn(),
    selectedText: '',
    fullContextText: '',
    onInsertText: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Visibility and Basic Rendering', () => {
    it('renders correctly when visible', () => {
      const { getByTestId, getByText } = render(<AutoWritingModal {...defaultProps} />);

      expect(getByTestId('auto-writing-modal')).toBeTruthy();
      expect(getByText('معاونِ تحریر و انشاء')).toBeTruthy();
      expect(getByTestId('tab-continuations')).toBeTruthy();
      expect(getByTestId('tab-formal-polish')).toBeTruthy();
      expect(getByTestId('tab-templates')).toBeTruthy();
      expect(getByTestId('tab-auto-tashkeel')).toBeTruthy();
    });

    it('does not render when visible is false', () => {
      const { queryByTestId } = render(
        <AutoWritingModal {...defaultProps} visible={false} />
      );

      expect(queryByTestId('auto-writing-modal')).toBeNull();
    });

    it('calls onClose when close button is pressed', () => {
      const onClose = jest.fn();
      const { getByTestId } = render(
        <AutoWritingModal {...defaultProps} onClose={onClose} />
      );

      fireEvent.press(getByTestId('auto-writing-close-button'));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('displays selected text badge when selectedText is provided', () => {
      const { getByTestId, getByText } = render(
        <AutoWritingModal {...defaultProps} selectedText="بسم الله" />
      );

      expect(getByTestId('selected-text-badge')).toBeTruthy();
      expect(getByText('"بسم الله"')).toBeTruthy();
    });
  });

  describe('Tab Navigation', () => {
    it('switches between all 4 tabs and renders the corresponding sections', () => {
      const { getByTestId, queryByTestId } = render(<AutoWritingModal {...defaultProps} />);

      // Default tab: Continuations
      expect(getByTestId('continuations-section')).toBeTruthy();
      expect(queryByTestId('formal-polish-section')).toBeNull();

      // Switch to Formal Polish
      fireEvent.press(getByTestId('tab-formal-polish'));
      expect(getByTestId('formal-polish-section')).toBeTruthy();
      expect(queryByTestId('continuations-section')).toBeNull();

      // Switch to Scholarly Templates
      fireEvent.press(getByTestId('tab-templates'));
      expect(getByTestId('templates-section')).toBeTruthy();
      expect(queryByTestId('formal-polish-section')).toBeNull();

      // Switch to Auto-Tashkeel
      fireEvent.press(getByTestId('tab-auto-tashkeel'));
      expect(getByTestId('auto-tashkeel-section')).toBeTruthy();
      expect(queryByTestId('templates-section')).toBeNull();
    });
  });

  describe('Tab 1: Continuations (فوری تکمیل)', () => {
    it('shows matched continuations when context has a match', () => {
      const onInsertText = jest.fn();
      const onClose = jest.fn();
      const { getByTestId, getByText } = render(
        <AutoWritingModal
          {...defaultProps}
          fullContextText="قال رسول الله"
          onInsertText={onInsertText}
          onClose={onClose}
        />
      );

      expect(getByText('صلى الله عليه وسلم')).toBeTruthy();
      expect(getByTestId('continuation-item-0')).toBeTruthy();

      fireEvent.press(getByTestId('continuation-item-0'));
      expect(onInsertText).toHaveBeenCalledWith('صلى الله عليه وسلم', false);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('shows default Islamic continuations when context does not match specific triggers', () => {
      const onInsertText = jest.fn();
      const onClose = jest.fn();
      const { getByTestId } = render(
        <AutoWritingModal
          {...defaultProps}
          fullContextText="عیسوی تقویم کے مطابق"
          onInsertText={onInsertText}
          onClose={onClose}
        />
      );

      // Default phrase item 0 is 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'
      const item0 = getByTestId('default-continuation-item-0');
      expect(item0).toBeTruthy();

      fireEvent.press(item0);
      expect(onInsertText).toHaveBeenCalledWith('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', false);
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Tab 2: Formal Polish (فصیح اردو)', () => {
    it('automatically populates and elevates selectedText', () => {
      const onInsertText = jest.fn();
      const onClose = jest.fn();
      const selectedText = 'بات یہ ہے کہ میں نے کہا یہ اچھا ہے';

      const { getByTestId } = render(
        <AutoWritingModal
          {...defaultProps}
          selectedText={selectedText}
          onInsertText={onInsertText}
          onClose={onClose}
        />
      );

      // Navigate to Formal Polish tab
      fireEvent.press(getByTestId('tab-formal-polish'));

      expect(getByTestId('polished-text-preview').props.value).toBe(
        'امرِ واقعہ یہ ہے کہ راقم الحروف نے عرض کیا یہ مستحسن ہے'
      );

      // Press insert
      fireEvent.press(getByTestId('insert-formal-button'));
      expect(onInsertText).toHaveBeenCalledWith(
        'امرِ واقعہ یہ ہے کہ راقم الحروف نے عرض کیا یہ مستحسن ہے',
        true
      );
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('allows typing custom text, elevating it, and inserting without selection', () => {
      const onInsertText = jest.fn();
      const onClose = jest.fn();

      const { getByTestId } = render(
        <AutoWritingModal
          {...defaultProps}
          selectedText=""
          onInsertText={onInsertText}
          onClose={onClose}
        />
      );

      fireEvent.press(getByTestId('tab-formal-polish'));

      // Enter text
      fireEvent.changeText(getByTestId('polish-input'), 'بہت زیادہ');
      // Elevate text
      fireEvent.press(getByTestId('elevate-button'));

      expect(getByTestId('polished-text-preview').props.value).toBe('کثیر المقدار');

      fireEvent.press(getByTestId('insert-formal-button'));
      expect(onInsertText).toHaveBeenCalledWith('کثیر المقدار', false);
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Tab 3: Scholarly Templates (کتابی سانچے)', () => {
    it('displays all scholarly templates and inserts selected template', () => {
      const onInsertText = jest.fn();
      const onClose = jest.fn();

      const { getByTestId, getByText } = render(
        <AutoWritingModal
          {...defaultProps}
          onInsertText={onInsertText}
          onClose={onClose}
        />
      );

      fireEvent.press(getByTestId('tab-templates'));

      // Check templates exist
      expect(getByTestId('template-item-fatwa-base')).toBeTruthy();
      expect(getByTestId('template-item-quranic-ayah')).toBeTruthy();
      expect(getByTestId('template-item-hadith-takhreej')).toBeTruthy();
      expect(getByTestId('template-item-poetry-couplet')).toBeTruthy();
      expect(getByTestId('template-item-preface')).toBeTruthy();

      // Insert Fatwa template
      fireEvent.press(getByTestId('insert-template-fatwa-base'));
      expect(onInsertText).toHaveBeenCalledWith(
        'الجواب وبالله التوفيق:\n\n...\n\nوالله تعالى أعلم بالصواب.',
        false
      );
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Tab 4: Auto-Tashkeel (خودکار اعراب)', () => {
    it('automatically vocalizes selectedText and inserts with replaceSelection=true', () => {
      const onInsertText = jest.fn();
      const onClose = jest.fn();

      const { getByTestId } = render(
        <AutoWritingModal
          {...defaultProps}
          selectedText="الحمد لله"
          onInsertText={onInsertText}
          onClose={onClose}
        />
      );

      fireEvent.press(getByTestId('tab-auto-tashkeel'));

      expect(getByTestId('vocalized-text-preview').props.children).toBe('الْحَمْدُ لِلَّهِ');

      fireEvent.press(getByTestId('insert-tashkeel-button'));
      expect(onInsertText).toHaveBeenCalledWith('الْحَمْدُ لِلَّهِ', true);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('allows typing custom text and vocalizing via Vocalize button', () => {
      const onInsertText = jest.fn();
      const onClose = jest.fn();

      const { getByTestId } = render(
        <AutoWritingModal
          {...defaultProps}
          selectedText=""
          onInsertText={onInsertText}
          onClose={onClose}
        />
      );

      fireEvent.press(getByTestId('tab-auto-tashkeel'));

      fireEvent.changeText(getByTestId('tashkeel-input'), 'سبحان الله');
      fireEvent.press(getByTestId('vocalize-button'));

      expect(getByTestId('vocalized-text-preview').props.children).toBe('سُبْحَانَ اللَّهِ');

      fireEvent.press(getByTestId('insert-tashkeel-button'));
      expect(onInsertText).toHaveBeenCalledWith('سُبْحَانَ اللَّهِ', false);
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});
