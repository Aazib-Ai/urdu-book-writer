import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ContentDocument, ContentBlock, extractHeadingsFromDocument, DocumentHeading } from '../../../domain/content';
import { EditorState } from '../state/editor-state';
import { EditorService } from '../services/editor-service';
import { EditorCommand } from '../../../domain/operations/editor-commands';
import { CommandHistory } from '../../../domain/history';
import { useRouter } from 'expo-router';
import { FormattingToolbar } from '../../styles/components/FormattingToolbar';
import { PageVisualizationView } from '../components/PageVisualizationView';
import { PageBudgetBar } from '../components/PageBudgetBar';
import { EditorOutlineDrawer } from '../components/EditorOutlineDrawer';
import { WordDiacriticsModal } from '../components/WordDiacriticsModal';
import { AutoWritingModal } from '../components/AutoWritingModal';
import { calculatePageBudget } from '../services/page-budget';
import { OutlineNode } from '../../../domain/outline';
import { ProjectManifest } from '../../../domain/project-manifest';
import { toUrduDigits } from '../../../utils/numerals';

export interface EditorScreenProps {
  nodeId: string;
  initialDocument: ContentDocument;
  onSave: (doc: ContentDocument) => Promise<void>;
  chapterTitle?: string;
  bookTitle?: string;
  projects?: ProjectManifest[];
  activeProjectId?: string;
  onSelectProject?: (projectId: string) => void;
  onCreateNewProject?: () => void;
  outlineNodes?: OutlineNode[];
  onSelectChapter?: (nodeId: string) => void;
  onCreateChapter?: (title: string, parentId?: string) => void;
  onPromoteHeadingToOutline?: (headingText: string) => void;
}

export interface SymbolItem {
  label: string;
  char: string;
  display: string;
  category: 'diacritics' | 'honorifics' | 'punctuation' | 'numerals';
}

const HARAKAT: SymbolItem[] = [
  // Diacritics / اعراب
  { label: 'زبر', char: 'َ', display: 'بَ', category: 'diacritics' },
  { label: 'زیر', char: 'ِ', display: 'بِ', category: 'diacritics' },
  { label: 'پیش', char: 'ُ', display: 'بُ', category: 'diacritics' },
  { label: 'دو زبر', char: 'ً', display: 'بً', category: 'diacritics' },
  { label: 'دو زیر', char: 'ٍ', display: 'بٍ', category: 'diacritics' },
  { label: 'دو پیش', char: 'ٌ', display: 'بٌ', category: 'diacritics' },
  { label: 'جزم / سکون', char: 'ْ', display: 'بْ', category: 'diacritics' },
  { label: 'تشدید', char: 'ّ', display: 'بّ', category: 'diacritics' },
  { label: 'کھڑا زبر', char: 'ٰ', display: 'بٰ', category: 'diacritics' },
  { label: 'کھڑی زیر', char: 'ٖ', display: 'بٖ', category: 'diacritics' },
  { label: 'الٹا پیش', char: 'ٗ', display: 'بٗ', category: 'diacritics' },
  { label: 'ہمزہ', char: 'ء', display: 'ء', category: 'diacritics' },
  { label: 'ہمزہ بالا', char: 'ٔ', display: 'ئ', category: 'diacritics' },
  { label: 'مد', char: 'ٓ', display: 'آ', category: 'diacritics' },

  // Islamic Honorifics & Quranic Signs / رموز و القاب
  { label: 'بسم اللہ', char: '﷽', display: '﷽', category: 'honorifics' },
  { label: 'درود شریف', char: 'ﷺ', display: 'ﷺ', category: 'honorifics' },
  { label: 'جل جلالہ', char: 'ﷻ', display: 'ﷻ', category: 'honorifics' },
  { label: 'رضی اللہ عنہ', char: 'ؓ', display: 'ؓ', category: 'honorifics' },
  { label: 'رحمۃ اللہ علیہ', char: 'ؒ', display: 'ؒ', category: 'honorifics' },
  { label: 'علیہ السلام', char: 'ؑ', display: 'ؑ', category: 'honorifics' },
  { label: 'قدس سرہ', char: 'ۿ', display: 'ۿ', category: 'honorifics' },
  { label: 'سجدہ', char: '۩', display: '۩', category: 'honorifics' },
  { label: 'حزب', char: '۞', display: '۞', category: 'honorifics' },
  { label: 'آیت نشان', char: '۝', display: '۝', category: 'honorifics' },
  { label: 'قرآنی قوس دائیں', char: '﴿', display: '﴿', category: 'honorifics' },
  { label: 'قرآنی قوس بائیں', char: '﴾', display: '﴾', category: 'honorifics' },
  { label: 'محراب و گل', char: '❦', display: '❦', category: 'honorifics' },
  { label: 'مصرعہ', char: '؏', display: '؏', category: 'honorifics' },
  { label: 'نمبر نشان', char: '؀', display: '؀', category: 'honorifics' },
  { label: 'سنہ نشان', char: '؁', display: '؁', category: 'honorifics' },
  { label: 'صفحہ نشان', char: '؂', display: '؂', category: 'honorifics' },
  { label: 'شاعر نشان', char: '؃', display: '؃', category: 'honorifics' },
  { label: 'تخلص نشان', char: '؎', display: '؎', category: 'honorifics' },

  // Punctuation & Brackets / اوقاف و قوسین
  {
    label: 'سطر کا اختتام / نئی سطر (Line Cut-off / Break)',
    char: '\n',
    display: '↵ سطر کٹ',
    category: 'punctuation',
  },
  { label: 'ختمہ', char: '۔', display: '۔', category: 'punctuation' },
  { label: 'سوالیہ', char: '؟', display: '؟', category: 'punctuation' },
  { label: 'سکتہ', char: '،', display: '،', category: 'punctuation' },
  { label: 'وقفہ', char: '؛', display: '؛', category: 'punctuation' },
  { label: 'رابطہ', char: ':', display: ':', category: 'punctuation' },
  { label: 'تفصیلیہ', char: ':-', display: ':-', category: 'punctuation' },
  { label: 'وین شروع', char: '«', display: '«', category: 'punctuation' },
  { label: 'وین ختم', char: '»', display: '»', category: 'punctuation' },
  { label: 'اقتباس دائیں', char: '”', display: '”', category: 'punctuation' },
  { label: 'اقتباس بائیں', char: '“', display: '“', category: 'punctuation' },
  { label: 'خط وحدت / ڈیش', char: '—', display: '—', category: 'punctuation' },
  { label: 'قوسین دائیں', char: '(', display: '(', category: 'punctuation' },
  { label: 'قوسین بائیں', char: ')', display: ')', category: 'punctuation' },
  { label: 'ترشح / نقطے', char: '...', display: '...', category: 'punctuation' },

  // Numerals & Badges / اعداد و علامات
  { label: '(۱)', char: '(۱)', display: '(۱)', category: 'numerals' },
  { label: '(۲)', char: '(۲)', display: '(۲)', category: 'numerals' },
  { label: '(۳)', char: '(۳)', display: '(۳)', category: 'numerals' },
  { label: '(۴)', char: '(۴)', display: '(۴)', category: 'numerals' },
  { label: '(۵)', char: '(۵)', display: '(۵)', category: 'numerals' },
  { label: '(۶)', char: '(۶)', display: '(۶)', category: 'numerals' },
  { label: '(۷)', char: '(۷)', display: '(۷)', category: 'numerals' },
  { label: '(۸)', char: '(۸)', display: '(۸)', category: 'numerals' },
  { label: '(۹)', char: '(۹)', display: '(۹)', category: 'numerals' },
  { label: '(۱۰)', char: '(۱۰)', display: '(۱۰)', category: 'numerals' },
  { label: '۰', char: '۰', display: '۰', category: 'numerals' },
  { label: '۱', char: '۱', display: '۱', category: 'numerals' },
  { label: '۲', char: '۲', display: '۲', category: 'numerals' },
  { label: '۳', char: '۳', display: '۳', category: 'numerals' },
  { label: '۴', char: '۴', display: '۴', category: 'numerals' },
  { label: '۵', char: '۵', display: '۵', category: 'numerals' },
  { label: '۶', char: '۶', display: '۶', category: 'numerals' },
  { label: '۷', char: '۷', display: '۷', category: 'numerals' },
  { label: '۸', char: '۸', display: '۸', category: 'numerals' },
  { label: '۹', char: '۹', display: '۹', category: 'numerals' },
];

const FONTS = [
  'Noto Nastaliq Urdu',
  'Jameel Noori Nastaleeq',
  'Amiri Naskh',
  'Noto Sans Arabic',
  'System',
];

const resolveEditorFontFamily = (fontName: string) => {
  if (Platform.OS === 'android') {
    if (fontName === 'System') return undefined;
    if (fontName === 'Jameel Noori Nastaleeq') return 'Noto Nastaliq Urdu';
    return fontName;
  }
  return fontName;
};

export const EditorScreen: React.FC<EditorScreenProps> = ({
  nodeId,
  initialDocument,
  onSave,
  chapterTitle = 'پہلا باب',
  bookTitle,
  projects = [],
  activeProjectId,
  onSelectProject,
  onCreateNewProject,
  outlineNodes = [],
  onSelectChapter,
  onCreateChapter,
  onPromoteHeadingToOutline,
}) => {
  const router = useRouter();
  const [state, setState] = useState<EditorState>({
    document: initialDocument,
    caretPosition: null,
    selection: null,
    saveStatus: 'clean',
    isComposing: false,
  });

  const [history] = useState(() => new CommandHistory());
  const [, setHistoryTick] = useState(0);
  const [fontModalVisible, setFontModalVisible] = useState(false);
  const [bookSwitcherVisible, setBookSwitcherVisible] = useState(false);
  const [isOutlineDrawerVisible, setIsOutlineDrawerVisible] = useState(false);
  const [overflowMenuVisible, setOverflowMenuVisible] = useState(false);
  const [currentFont, setCurrentFont] = useState('Noto Nastaliq Urdu');
  const [currentFontSize, setCurrentFontSize] = useState(19);
  const [currentLineSpacing, setCurrentLineSpacing] = useState(1.95);
  const [isHarakatOpen, setIsHarakatOpen] = useState(false);
  const [selectedSymbolCategory, setSelectedSymbolCategory] = useState<
    'all' | 'diacritics' | 'honorifics' | 'punctuation' | 'numerals'
  >('all');
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [viewMode, setViewMode] = useState<'continuous' | 'page'>('continuous');

  const [selectionRange, setSelectionRange] = useState<{ start: number; end: number } | null>(null);
  const [currentCharacterStyle, setCurrentCharacterStyle] = useState<any>({});
  const [isDiacriticsModalVisible, setIsDiacriticsModalVisible] = useState(false);
  const [isAutoWritingModalVisible, setIsAutoWritingModalVisible] = useState(false);
  const [wordForDiacritics, setWordForDiacritics] = useState('');

  const textInputRef = useRef<TextInput>(null);


  // Sync state when initialDocument or nodeId changes
  useEffect(() => {
    setState((prev) => ({
      ...prev,
      document: initialDocument,
      saveStatus: 'clean',
    }));
  }, [nodeId, initialDocument]);

  // Extract live headings from active document
  const extractedHeadings = useMemo<DocumentHeading[]>(() => {
    if (!state.document) return [];
    return extractHeadingsFromDocument(state.document);
  }, [state.document]);

  const pageBudget = useMemo(() => {
    if (!state.document) {
      return {
        totalHeight: 0,
        pageHeight: 800,
        pageCount: 1,
        currentPage: 1,
        fillPercentage: 0,
        remainingLines: 30,
        status: 'normal' as const,
        pageBoundaries: [],
      };
    }
    return calculatePageBudget(state.document, {
      fontSize: currentFontSize,
      lineHeightMultiplier: currentLineSpacing,
      pageHeight: 800,
    });
  }, [state.document, currentFontSize, currentLineSpacing]);

  const handleAutoFit = () => {
    if (pageBudget.fillPercentage > 100) {
      setCurrentFontSize((prev) => Math.max(14, prev - 1));
      setCurrentLineSpacing((prev) => Math.max(1.5, prev - 0.1));
    } else if (pageBudget.fillPercentage < 60) {
      setCurrentFontSize((prev) => Math.min(22, prev + 1));
      setCurrentLineSpacing((prev) => Math.min(2.2, prev + 0.1));
    }
  };

  const insertFatwaTemplate = () => {
    setState((prev) => {
      if (!prev.document) return prev;
      const templateBlocks = [
        {
          id: `b-${Date.now()}-1`,
          type: 'Paragraph',
          paragraphStyleId: 'title',
          textRun: { text: 'الْجَوَابُ حَامِدًا وَّمُصَلِّيًا' },
        },
        {
          id: `b-${Date.now()}-2`,
          type: 'Paragraph',
          paragraphStyleId: 'subtitle',
          textRun: { text: 'استفتاء (۱)' },
        },
        {
          id: `b-${Date.now()}-3`,
          type: 'Paragraph',
          textRun: {
            text: 'کیا فرماتے ہیں مفتیانِ کرام اس مسئلہ کے بارے میں؟',
          },
        },
        {
          id: `b-${Date.now()}-4`,
          type: 'Paragraph',
          textRun: {
            text: 'المستفتی: محمد زید، کراچی',
          },
        },
        {
          id: `b-${Date.now()}-5`,
          type: 'Paragraph',
          paragraphStyleId: 'subtitle',
          textRun: { text: 'الجواب وباللہ التوفیق' },
        },
        {
          id: `b-${Date.now()}-6`,
          type: 'Paragraph',
          textRun: {
            text: 'صورتِ مسؤلہ میں شرعی حکم یہ ہے کہ...',
          },
        },
        {
          id: `b-${Date.now()}-7`,
          type: 'Paragraph',
          textRun: {
            text: 'فقط واللہ تعالیٰ اعلم بالصواب',
          },
        },
      ] as any;

      return {
        ...prev,
        document: {
          ...prev.document,
          revision: (((prev.document.revision as number) || 0) + 1) as any,
          blocks: templateBlocks,
        },
        saveStatus: 'pending',
      };
    });
  };

  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const filteredSymbols = useMemo(() => {
    if (selectedSymbolCategory === 'all') return HARAKAT;
    return HARAKAT.filter((item) => item.category === selectedSymbolCategory);
  }, [selectedSymbolCategory]);

  useEffect(() => {
    const handleShow = (e: any) => {
      setKeyboardVisible(true);
      if (e?.endCoordinates?.height) {
        setKeyboardHeight(e.endCoordinates.height);
      }
    };
    const handleHide = () => {
      setKeyboardVisible(false);
      setKeyboardHeight(0);
    };

    const showSub = Keyboard.addListener('keyboardDidShow', handleShow);
    const hideSub = Keyboard.addListener('keyboardDidHide', handleHide);
    const willShowSub = Keyboard.addListener('keyboardWillShow', handleShow);
    const willHideSub = Keyboard.addListener('keyboardWillHide', handleHide);
    return () => {
      showSub.remove();
      hideSub.remove();
      willShowSub.remove();
      willHideSub.remove();
    };
  }, []);

  // Word, Character & Reading Time Stats
  const wordCount = useMemo(() => {
    if (!state.document) return 0;
    return state.document.blocks.reduce((acc, block) => {
      if ('textRun' in block && block.textRun) {
        return acc + block.textRun.text.split(/\s+/).filter((w) => w.length > 0).length;
      }
      return acc;
    }, 0);
  }, [state.document]);

  const charCount = useMemo(() => {
    if (!state.document) return 0;
    return state.document.blocks.reduce((acc, block) => {
      if ('textRun' in block && block.textRun) {
        return acc + block.textRun.text.length;
      }
      return acc;
    }, 0);
  }, [state.document]);

  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  const handleUndo = useCallback(() => {
    const entry = history.undo();
    if (!entry) return;
    setHistoryTick((t) => t + 1);

    setState((prev) => {
      if (!prev.document) return prev;
      const newDoc = EditorService.applyCommand(prev.document, entry.inverse as EditorCommand);
      return { ...prev, document: newDoc, saveStatus: 'pending' };
    });
  }, [history]);

  const handleRedo = useCallback(() => {
    const entry = history.redo();
    if (!entry) return;
    setHistoryTick((t) => t + 1);

    setState((prev) => {
      if (!prev.document) return prev;
      const newDoc = EditorService.applyCommand(prev.document, entry.command as EditorCommand);
      return { ...prev, document: newDoc, saveStatus: 'pending' };
    });
  }, [history]);

  // Debounced Autosave
  useEffect(() => {
    if (state.saveStatus === 'pending') {
      const timer = setTimeout(() => {
        setState((prev) => ({ ...prev, saveStatus: 'saving' }));
        if (state.document) {
          onSave(state.document)
            .then(() => {
              setState((prev) => ({ ...prev, saveStatus: 'saved' }));
            })
            .catch(() => {
              setState((prev) => ({ ...prev, saveStatus: 'error' }));
            });
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [state.saveStatus, state.document, onSave]);

  const getSaveStatusText = () => {
    switch (state.saveStatus) {
      case 'saving':
        return 'محفوظ ہو رہا ہے...';
      case 'saved':
        return 'محفوظ ہے';
      case 'pending':
        return 'تبدیلی...';
      case 'error':
        return 'خرابی';
      default:
        return 'محفوظ ہے';
    }
  };

  const getBlockPosition = (globalOffset: number, blocks: ContentBlock[]) => {
    let current = 0;
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      if (!block) continue;
      if (block.type === 'PageBreak') {
        current += 5;
        continue;
      }
      const len = (block as any).textRun?.text.length || 0;
      if (globalOffset <= current + len) {
        return { blockIndex: i, blockId: block.id, offset: globalOffset - current, block };
      }
      current += len + 1;
    }
    const lastIdx = Math.max(0, blocks.length - 1);
    const lastBlock = blocks[lastIdx];
    return {
      blockIndex: lastIdx,
      blockId: lastBlock?.id,
      offset: (lastBlock as any)?.textRun?.text.length || 0,
      block: lastBlock,
    };
  };



  const handleChangeText = (newText: string) => {
    setState((prev) => {
      if (!prev.document) return prev;
      const oldBlocks = prev.document.blocks;
      const cleanText = newText.replace(/\n---\n/g, '\n');
      const newLines = cleanText.split('\n');

      const newBlocksList: ContentBlock[] = [];
      let oldBlocksPool = [...oldBlocks];

      for (const line of newLines) {
        const matchIdx = oldBlocksPool.findIndex(
          (b) => b && b.type !== 'PageBreak' && (b as any).textRun?.text === line,
        );
        if (matchIdx !== -1) {
          newBlocksList.push(oldBlocksPool[matchIdx]!);
          oldBlocksPool = oldBlocksPool.slice(matchIdx + 1);
        } else {
          let firstAvailIdx = oldBlocksPool.findIndex((b) => b && b.type !== 'PageBreak');
          if (firstAvailIdx !== -1) {
            const firstAvail = oldBlocksPool[firstAvailIdx]!;
            newBlocksList.push({
              ...firstAvail,
              textRun: { ...(firstAvail as any).textRun, text: line },
            } as any);
            oldBlocksPool.splice(firstAvailIdx, 1);
          } else {
            newBlocksList.push({
              id: `block-${Date.now()}-${Math.random().toString(36).substring(2, 9)}` as any,
              type: 'Paragraph',
              textRun: { text: line, spans: [] },
            } as any);
          }
        }
      }

      return {
        ...prev,
        document: { ...prev.document, blocks: newBlocksList },
        saveStatus: 'pending',
      };
    });
  };

  const handleSelectionChange = (e: any) => {
    const { start, end } = e.nativeEvent.selection;
    setSelectionRange({ start, end });
  };

  const getFullText = () => {
    if (!state.document) return '';
    return state.document.blocks
      .map((b) => (b.type === 'PageBreak' ? '\n---\n' : (b as any).textRun?.text || ''))
      .join('\n');
  };

  const insertTextAtSelection = (text: string) => {
    if (!selectionRange) {
      const currentFullText = getFullText();
      handleChangeText(currentFullText + text);
      return;
    }
    const { start, end } = selectionRange;
    const currentFullText = getFullText();
    const newText = currentFullText.substring(0, start) + text + currentFullText.substring(end);
    handleChangeText(newText);

    setTimeout(() => {
      textInputRef.current?.setNativeProps({
        selection: { start: start + text.length, end: start + text.length },
      });
      setSelectionRange({ start: start + text.length, end: start + text.length });
    }, 50);
  };

  const getSelectedText = useCallback(() => {
    if (!selectionRange || selectionRange.start === selectionRange.end) return '';
    const full = getFullText();
    const start = Math.min(selectionRange.start, selectionRange.end);
    const end = Math.max(selectionRange.start, selectionRange.end);
    return full.substring(start, end);
  }, [selectionRange, state.document]);

  const handleSelectionHeading = (level: 'H1' | 'H2' | 'H3' | 'normal') => {
    const typeMap: Record<string, string> = {
      H1: 'title',
      H2: 'subtitle',
      H3: 'heading',
      normal: 'body',
    };
    handleParagraphStyleChange({ type: typeMap[level] || 'body' });
  };

  const handleSelectionStyle = (style: 'bold' | 'italic' | 'underline' | 'highlight') => {
    switch (style) {
      case 'bold':
        handleCharacterStyleChange({
          fontWeight: currentCharacterStyle?.fontWeight === 'bold' ? 'normal' : 'bold',
        });
        break;
      case 'italic':
        handleCharacterStyleChange({
          fontStyle: currentCharacterStyle?.fontStyle === 'italic' ? 'normal' : 'italic',
        });
        break;
      case 'underline':
        handleCharacterStyleChange({
          underline: !currentCharacterStyle?.underline,
        });
        break;
      case 'highlight':
        handleCharacterStyleChange({
          highlight: !currentCharacterStyle?.highlight,
        });
        break;
    }
  };

  const handleSelectionColor = (color: string) => {
    handleCharacterStyleChange({ textColor: color });
  };

  const handleOpenDiacritics = () => {
    let word = getSelectedText();
    if (!word && selectionRange) {
      const full = getFullText();
      const pos = selectionRange.start;
      const leftMatch = full.slice(0, pos).match(/[\S]+$/);
      const rightMatch = full.slice(pos).match(/^[\S]+/);
      const leftPart = leftMatch ? leftMatch[0] : '';
      const rightPart = rightMatch ? rightMatch[0] : '';
      word = leftPart + rightPart;
    }
    setWordForDiacritics(word || 'بِسْمِ');
    setIsDiacriticsModalVisible(true);
  };

  const handleApplyDiacritics = (vocalizedWord: string) => {
    setIsDiacriticsModalVisible(false);
    insertTextAtSelection(vocalizedWord);
  };

  const handleOpenAutoWriting = () => {
    setIsAutoWritingModalVisible(true);
  };

  const handleInsertAutoWriting = (text: string, _replaceSelection?: boolean) => {
    setIsAutoWritingModalVisible(false);
    insertTextAtSelection(text);
  };

  const handlePromoteSelectionToChapter = () => {
    const selectedText = getSelectedText();
    if (selectedText.trim()) {
      if (onPromoteHeadingToOutline) {
        onPromoteHeadingToOutline(selectedText.trim());
      } else if (onCreateChapter) {
        onCreateChapter(selectedText.trim());
      }
    }
  };

  const handleSelectionBlockquote = () => {
    handleParagraphStyleChange({ type: 'blockquote' });
  };

  const handleSelectionPoetry = () => {
    handleParagraphStyleChange({ type: 'poetry' });
  };

  const handleSelectionDelete = () => {
    insertTextAtSelection('');
  };

  const handleParagraphStyleChange = (updates: any) => {
    if (!state.document) return;
    const { start, end } = selectionRange || { start: 0, end: 0 };
    const startPos = getBlockPosition(start, state.document.blocks);
    const endPos = getBlockPosition(end, state.document.blocks);

    setState((prev) => {
      let currentDoc = prev.document!;
      for (let i = startPos.blockIndex; i <= endPos.blockIndex; i++) {
        const b = currentDoc.blocks[i];
        if (!b || b.type === 'PageBreak') continue;
        currentDoc = EditorService.applyCommand(currentDoc, {
          type: 'UpdateParagraphStyle',
          blockId: b.id as any,
          paragraphStyleId: updates.type,
          alignment: updates.alignment,
          direction: updates.direction,
        });
      }
      return { ...prev, document: currentDoc, saveStatus: 'pending' };
    });
  };

  const handleCharacterStyleChange = (updates: any) => {
    setCurrentCharacterStyle((prev: any) => ({ ...prev, ...updates }));
    if (!state.document) return;
    const { start, end } = selectionRange || { start: 0, end: 0 };

    const startPos = getBlockPosition(start, state.document.blocks);
    const endPos = getBlockPosition(end, state.document.blocks);

    setState((prev) => {
      let currentDoc = prev.document!;
      for (let i = startPos.blockIndex; i <= endPos.blockIndex; i++) {
        const b = currentDoc.blocks[i];
        if (!b || b.type === 'PageBreak' || !('textRun' in b)) continue;

        const bStart = i === startPos.blockIndex ? startPos.offset : 0;
        const bEnd = i === endPos.blockIndex ? endPos.offset : b.textRun.text.length;

        if (bStart === bEnd && start !== end) continue;

        Object.keys(updates).forEach((key) => {
          const val = updates[key];
          const isRemoving = val === 'normal' || val === false;

          if (isRemoving) {
            currentDoc = EditorService.applyCommand(currentDoc, {
              type: 'RemoveSpan',
              blockId: b.id as any,
              start: bStart,
              end: start === end ? b.textRun.text.length : bEnd,
              attributeKeys: [key as any],
            });
          } else {
            currentDoc = EditorService.applyCommand(currentDoc, {
              type: 'ApplySpan',
              blockId: b.id as any,
              start: bStart,
              end: start === end ? b.textRun.text.length : bEnd,
              attributes: { [key]: val },
            });
          }
        });
      }
      return { ...prev, document: currentDoc, saveStatus: 'pending' };
    });
  };

  const insertPageBreak = () => {
    if (!state.document) return;
    const { start } = selectionRange || { start: 0, end: 0 };
    const pos = getBlockPosition(start, state.document.blocks);

    setState((prev) => {
      if (!prev.document) return prev;
      const blocks = [...prev.document.blocks];
      blocks.splice(pos.blockIndex + 1, 0, { id: `pb-${Date.now()}` as any, type: 'PageBreak' });
      return { ...prev, document: { ...prev.document, blocks }, saveStatus: 'pending' };
    });
  };

  const handleInsertList = (type: 'bullet' | 'number' | 'check') => {
    if (!state.document) return;
    const { start, end } = selectionRange || { start: 0, end: 0 };
    const startPos = getBlockPosition(start, state.document.blocks);
    const endPos = getBlockPosition(end, state.document.blocks);

    setState((prev) => {
      let currentDoc = prev.document!;
      for (let i = startPos.blockIndex; i <= endPos.blockIndex; i++) {
        const b = currentDoc.blocks[i];
        if (!b || b.type === 'PageBreak') continue;
        currentDoc = EditorService.applyCommand(currentDoc, {
          type: 'ToggleList',
          blockId: b.id as any,
          listType: type,
        });
      }
      return { ...prev, document: currentDoc, saveStatus: 'pending' };
    });
  };

  const handleJumpToHeading = (heading: DocumentHeading) => {
    if (textInputRef.current) {
      textInputRef.current.setNativeProps({
        selection: { start: heading.charOffset, end: heading.charOffset + heading.text.length },
      });
      setSelectionRange({
        start: heading.charOffset,
        end: heading.charOffset + heading.text.length,
      });
    }
  };

  const handleOverflowMenu = () => {
    setOverflowMenuVisible(true);
  };

  if (!state.document) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>تحریر لوڈ ہو رہی ہے...</Text>
      </View>
    );
  }

  let activeBlockData = undefined;
  if (state.document && state.document.blocks.length > 0) {
    const start = selectionRange?.start || 0;
    const pos = getBlockPosition(start, state.document.blocks);
    activeBlockData = pos.block;
  }

  const activeStyleId = (activeBlockData as any)?.paragraphStyleId || 'body';
  const activeAlignment = (activeBlockData as any)?.localParagraphOverrides?.alignment || 'right';
  const isH1 = activeStyleId === 'title' || ((activeBlockData as any)?.type === 'Heading' && (activeBlockData as any)?.level === 1);
  const isH2 = activeStyleId === 'subtitle' || ((activeBlockData as any)?.type === 'Heading' && (activeBlockData as any)?.level === 2);
  const isH3 = activeStyleId === 'heading' || ((activeBlockData as any)?.type === 'Heading' && (activeBlockData as any)?.level === 3);

  const isBold = currentCharacterStyle?.fontWeight === 'bold';
  const isItalic = currentCharacterStyle?.fontStyle === 'italic';
  const isUnderline = currentCharacterStyle?.underline === true;
  const activeTextColor = currentCharacterStyle?.textColor;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Top Header */}
      <View style={styles.header}>
        {/* Right in RTL: Back Button & Breadcrumbs */}
        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => (router.canGoBack?.() ? router.back() : router.push('/'))}
            style={styles.navBtn}
            accessibilityLabel="Go back"
          >
            <Text style={styles.navBtnText}>←</Text>
          </TouchableOpacity>

          {/* Book Switcher Button */}
          <TouchableOpacity
            style={styles.bookSelectorBtn}
            onPress={() => {
              if (projects && projects.length > 0) {
                setBookSwitcherVisible(true);
              } else {
                router.push('/');
              }
            }}
            accessibilityLabel="Switch book"
          >
            <Text style={styles.bookTitleText} numberOfLines={1}>
              📖 {bookTitle || 'کتاب'} ▾
            </Text>
          </TouchableOpacity>

          <Text style={styles.breadcrumbDivider}>›</Text>

          {/* Chapter Switcher Button */}
          <TouchableOpacity
            style={styles.chapterSelectorBtn}
            onPress={() => setIsOutlineDrawerVisible(true)}
            accessibilityLabel="Switch chapter"
          >
            <Text style={styles.chapterTitleText} numberOfLines={1}>
              {chapterTitle} ▾
            </Text>
          </TouchableOpacity>
        </View>

        {/* Left in RTL: Action Icons */}
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={() => setIsOutlineDrawerVisible(true)}
            style={styles.actionIconBtn}
            accessibilityLabel="Outline"
          >
            <Text style={styles.actionIconText}>📑</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setIsHarakatOpen(!isHarakatOpen)}
            style={[styles.actionIconBtn, isHarakatOpen && styles.actionIconBtnActive]}
            accessibilityLabel="Harakat"
          >
            <Text style={[styles.actionIconText, isHarakatOpen && { color: '#163E2B' }]}>◌َ</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => insertTextAtSelection('\n')}
            style={styles.actionIconBtn}
            accessibilityLabel="سطر کا اختتام / نئی سطر (Line Cut-off / Break)"
            testID="header-btn-line-break"
          >
            <Text style={styles.actionIconText}>↵</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleUndo}
            disabled={!history.canUndo()}
            style={[styles.actionIconBtn, !history.canUndo() && styles.disabledBtn]}
            accessibilityLabel="Undo"
          >
            <Text style={styles.actionIconText}>↩</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleRedo}
            disabled={!history.canRedo()}
            style={[styles.actionIconBtn, !history.canRedo() && styles.disabledBtn]}
            accessibilityLabel="Redo"
          >
            <Text style={styles.actionIconText}>↪</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setFontModalVisible(true)}
            style={styles.actionIconBtn}
            accessibilityLabel="Font settings"
          >
            <Text style={styles.fontSettingText}>Aa</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionIconBtn}
            onPress={handleOverflowMenu}
            accessibilityLabel="More options"
          >
            <Text style={styles.actionIconText}>⋮</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Slim Page Budget Status Bar */}
      <PageBudgetBar
        pageBudget={pageBudget}
        onInsertPageBreak={insertPageBreak}
        onAutoFit={handleAutoFit}
        onOpenOutline={() => setIsOutlineDrawerVisible(true)}
        viewMode={viewMode}
        onToggleViewMode={() => setViewMode((v) => (v === 'continuous' ? 'page' : 'continuous'))}
        saveStatusText={getSaveStatusText()}
        wordCount={wordCount}
        readingTime={readingTime}
      />

      {/* Writing Canvas */}
      <KeyboardAvoidingView
        style={styles.canvasContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.editorMainArea}>
          {viewMode === 'continuous' ? (
            <ScrollView
              style={styles.editorScrollView}
              contentContainerStyle={styles.editorScrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <TextInput
                ref={textInputRef}
                testID="editor-input"
                spellCheck={false}
                autoCorrect={false}
                autoCapitalize="none"
                multiline
                textAlignVertical="top"
                style={[
                  styles.textInput,
                  {
                    fontFamily: resolveEditorFontFamily(currentFont),
                    fontSize: isH1
                      ? Math.round(currentFontSize * 1.35)
                      : isH2
                      ? Math.round(currentFontSize * 1.2)
                      : isH3
                      ? Math.round(currentFontSize * 1.1)
                      : currentFontSize,
                    fontWeight: (isBold || isH1 || isH2 || isH3) ? 'bold' : 'normal',
                    fontStyle: isItalic ? 'italic' : 'normal',
                    textDecorationLine: isUnderline ? 'underline' : 'none',
                    textAlign: activeAlignment,
                    lineHeight: Math.round(
                      (isH1
                        ? Math.round(currentFontSize * 1.35)
                        : isH2
                        ? Math.round(currentFontSize * 1.2)
                        : isH3
                        ? Math.round(currentFontSize * 1.1)
                        : currentFontSize) * currentLineSpacing,
                    ),
                    color: activeTextColor || (isH1 ? '#163E2B' : '#18221E'),
                  },
                ]}
                value={getFullText()}
                onChangeText={handleChangeText}
                onSelectionChange={handleSelectionChange}
                placeholder="بسم اللہ الرحمٰن الرحیم... یہاں سے لکھنا شروع کریں"
                placeholderTextColor="#5D6D65"
              />
            </ScrollView>
          ) : (
            <PageVisualizationView
              document={state.document}
              chapterTitle={chapterTitle}
              onInsertFatwaTemplate={insertFatwaTemplate}
              onUpdateBlock={(id, text) => {
                setState((prev) => {
                  if (!prev.document) return prev;
                  const newBlocks = prev.document.blocks.map((b) =>
                    b.id === id && 'textRun' in b
                      ? { ...b, textRun: { ...(b as any).textRun, text } }
                      : b,
                  ) as any;
                  return {
                    ...prev,
                    document: {
                      ...prev.document,
                      revision: (((prev.document.revision as number) || 0) + 1) as any,
                      blocks: newBlocks,
                    },
                    saveStatus: 'pending',
                  };
                });
              }}
            />
          )}
        </View>

        {/* Bottom Toolbar & Harakat Palette Container */}
        <View
          style={[
            styles.bottomToolbarContainer,
            isKeyboardVisible
              ? { marginBottom: keyboardHeight + (Platform.OS === 'android' ? 44 : 0), paddingBottom: 0 }
              : styles.bottomToolbarFloating,
          ]}
        >
          {/* Diacritics / Harakat & Symbols Floating Bar */}
          {isHarakatOpen && (
            <View style={styles.harakatContainer}>
              {/* Category selector row */}
              <View style={styles.symbolCategoryRow}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.symbolCategoryScroll}
                  keyboardShouldPersistTaps="always"
                >
                  <TouchableOpacity
                    style={[
                      styles.symbolCategoryChip,
                      selectedSymbolCategory === 'all' && styles.symbolCategoryChipActive,
                    ]}
                    onPress={() => setSelectedSymbolCategory('all')}
                  >
                    <Text
                      style={[
                        styles.symbolCategoryText,
                        selectedSymbolCategory === 'all' && styles.symbolCategoryTextActive,
                      ]}
                    >
                      تمام
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.symbolCategoryChip,
                      selectedSymbolCategory === 'diacritics' && styles.symbolCategoryChipActive,
                    ]}
                    onPress={() => setSelectedSymbolCategory('diacritics')}
                  >
                    <Text
                      style={[
                        styles.symbolCategoryText,
                        selectedSymbolCategory === 'diacritics' && styles.symbolCategoryTextActive,
                      ]}
                    >
                      اعراب
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.symbolCategoryChip,
                      selectedSymbolCategory === 'honorifics' && styles.symbolCategoryChipActive,
                    ]}
                    onPress={() => setSelectedSymbolCategory('honorifics')}
                  >
                    <Text
                      style={[
                        styles.symbolCategoryText,
                        selectedSymbolCategory === 'honorifics' && styles.symbolCategoryTextActive,
                      ]}
                    >
                      رموز و القاب
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.symbolCategoryChip,
                      selectedSymbolCategory === 'punctuation' && styles.symbolCategoryChipActive,
                    ]}
                    onPress={() => setSelectedSymbolCategory('punctuation')}
                  >
                    <Text
                      style={[
                        styles.symbolCategoryText,
                        selectedSymbolCategory === 'punctuation' && styles.symbolCategoryTextActive,
                      ]}
                    >
                      اوقاف و قوسین
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.symbolCategoryChip,
                      selectedSymbolCategory === 'numerals' && styles.symbolCategoryChipActive,
                    ]}
                    onPress={() => setSelectedSymbolCategory('numerals')}
                  >
                    <Text
                      style={[
                        styles.symbolCategoryText,
                        selectedSymbolCategory === 'numerals' && styles.symbolCategoryTextActive,
                      ]}
                    >
                      اعداد و نشانات
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
                <TouchableOpacity
                  style={styles.harakatDismissBtn}
                  onPress={() => setIsHarakatOpen(false)}
                  accessibilityLabel="Close symbols"
                >
                  <Text style={styles.harakatDismissText}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* Symbols scroll row */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.harakatScroll}
                keyboardShouldPersistTaps="always"
              >
                {filteredSymbols.map((h, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.harakatBtn}
                    onPress={() => insertTextAtSelection(h.char)}
                    accessibilityLabel={h.label}
                  >
                    <Text style={styles.harakatChar}>{h.display}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Bottom Formatting Toolbar - Unified Single Bar */}
          <FormattingToolbar
            currentParagraphStyle={activeBlockData as any}
            currentCharacterStyle={currentCharacterStyle}
            onParagraphStyleChange={handleParagraphStyleChange}
            onCharacterStyleChange={handleCharacterStyleChange}
            onInsertPageBreak={insertPageBreak}
            onInsertLineBreak={() => insertTextAtSelection('\n')}
            onInsertFootnote={() => insertTextAtSelection('[۱]')}
            onInsertOrnament={() => insertTextAtSelection('❦')}
            onToggleHarakat={() => setIsHarakatOpen(!isHarakatOpen)}
            isHarakatOpen={isHarakatOpen}
            onOpenAutoWritingModal={handleOpenAutoWriting}
            onOpenDiacriticsModal={handleOpenDiacritics}
            onInsertList={handleInsertList}
            hasSelection={!!(selectionRange && selectionRange.start !== selectionRange.end)}
            selectedText={getSelectedText()}
            onPromoteToChapter={handlePromoteSelectionToChapter}
            onDeleteSelection={handleSelectionDelete}
            onColorSelect={handleSelectionColor}
            onBlockquote={handleSelectionBlockquote}
            onHighlight={() => handleSelectionStyle('highlight')}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Quick Book Switcher Modal */}
      <Modal
        visible={bookSwitcherVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setBookSwitcherVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setBookSwitcherVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>کتاب منتخب کریں</Text>
              <TouchableOpacity onPress={() => setBookSwitcherVisible(false)}>
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={projects}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const isActive = item.id === activeProjectId;
                return (
                  <TouchableOpacity
                    style={[styles.bookSelectItem, isActive && styles.bookSelectItemActive]}
                    onPress={() => {
                      setBookSwitcherVisible(false);
                      onSelectProject?.(item.id);
                    }}
                  >
                    <View style={styles.bookSelectItemContent}>
                      <Text style={[styles.bookSelectTitle, isActive && styles.bookSelectTitleActive]}>
                        📖 {item.title}
                      </Text>
                      {item.author ? (
                        <Text style={styles.bookSelectAuthor}>مصنف: {item.author}</Text>
                      ) : null}
                    </View>
                    {isActive && <Text style={styles.activeCheck}>✓</Text>}
                  </TouchableOpacity>
                );
              }}
              ListFooterComponent={
                <TouchableOpacity
                  style={styles.createNewBookBtn}
                  onPress={() => {
                    setBookSwitcherVisible(false);
                    if (onCreateNewProject) {
                      onCreateNewProject();
                    } else {
                      router.push('/');
                    }
                  }}
                >
                  <Text style={styles.createNewBookText}>+ نئی کتاب بنائیں (New Book)</Text>
                </TouchableOpacity>
              }
              contentContainerStyle={{ paddingVertical: 8 }}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Overflow Menu Modal */}
      <Modal
        visible={overflowMenuVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setOverflowMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setOverflowMenuVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>اختیارات و ترتیبات</Text>
              <TouchableOpacity onPress={() => setOverflowMenuVisible(false)}>
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity style={styles.overflowMenuItem} onPress={() => { setOverflowMenuVisible(false); router.push('/'); }}>
              <Text style={styles.overflowMenuItemText}>کتب خانہ (Library)</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.overflowMenuItem} onPress={() => { setOverflowMenuVisible(false); router.push('/outline'); }}>
              <Text style={styles.overflowMenuItemText}>خاکہ و فصول (Outline)</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.overflowMenuItem} onPress={() => { setOverflowMenuVisible(false); router.push('/preview'); }}>
              <Text style={styles.overflowMenuItemText}>پیش نظارہ (Preview)</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.overflowMenuItem} onPress={() => { setOverflowMenuVisible(false); insertFatwaTemplate(); }}>
              <Text style={styles.overflowMenuItemText}>فتویٰ فارمیٹ سانچہ</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.overflowMenuItem} onPress={() => { setOverflowMenuVisible(false); insertPageBreak(); }}>
              <Text style={styles.overflowMenuItemText}>صفحہ توڑ (Page Break)</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.overflowMenuItem} onPress={() => { 
              setOverflowMenuVisible(false); 
              Alert.alert(
                'کتاب کے اعداد و شمار',
                `الفاظ: ${toUrduDigits(wordCount)}\nحروف: ${toUrduDigits(charCount)}\nمطالعہ کا تخمینہ: ${toUrduDigits(readingTime)} منٹ\nعناوین: ${toUrduDigits(extractedHeadings.length)}`,
              );
            }}>
              <Text style={styles.overflowMenuItemText}>تفصیلی اعداد و شمار</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.overflowMenuItem, { borderBottomWidth: 0 }]} onPress={() => setOverflowMenuVisible(false)}>
              <Text style={[styles.overflowMenuItemText, { color: '#DC2626' }]}>منسوخ / بند کریں</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Font & Typography Settings Modal */}
      <Modal
        visible={fontModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFontModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setFontModalVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>فونٹ و خطاطی کی ترتیبات</Text>
              <TouchableOpacity onPress={() => setFontModalVisible(false)}>
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>فونٹ فیملی (Font Family)</Text>
            <ScrollView style={styles.fontList}>
              {FONTS.map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[styles.fontItem, currentFont === f && styles.fontItemSelected]}
                  onPress={() => setCurrentFont(f)}
                >
                  <Text style={styles.fontItemText}>{f}</Text>
                  {currentFont === f && <Text style={styles.fontCheck}>✓</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={[styles.modalLabel, { marginTop: 0, marginBottom: 0 }]}>فونٹ سائز</Text>
              <Text style={[styles.modalLabel, { marginTop: 0, marginBottom: 0 }]}>{toUrduDigits(currentFontSize)}</Text>
            </View>
            <View style={styles.sizeAdjuster}>
              <TouchableOpacity
                style={styles.adjustBtn}
                onPress={() => setCurrentFontSize((s) => Math.max(12, s - 1))}
              >
                <Text style={styles.adjustBtnText}>-</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.adjustBtn}
                onPress={() => setCurrentFontSize((s) => Math.min(44, s + 1))}
              >
                <Text style={styles.adjustBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
              <Text style={[styles.modalLabel, { marginTop: 0, marginBottom: 0 }]}>سطور کا فاصلہ (Line Spacing)</Text>
              <Text style={[styles.modalLabel, { marginTop: 0, marginBottom: 0 }]}>{currentLineSpacing.toFixed(2)}</Text>
            </View>
            <View style={styles.sizeAdjuster}>
              <TouchableOpacity
                style={styles.adjustBtn}
                onPress={() => setCurrentLineSpacing((s) => Math.max(1.2, +(s - 0.1).toFixed(2)))}
              >
                <Text style={styles.adjustBtnText}>-</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.adjustBtn}
                onPress={() => setCurrentLineSpacing((s) => Math.min(3.0, +(s + 0.1).toFixed(2)))}
              >
                <Text style={styles.adjustBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Live Outline & Headings Drawer */}
      <EditorOutlineDrawer
        visible={isOutlineDrawerVisible}
        onClose={() => setIsOutlineDrawerVisible(false)}
        outlineNodes={outlineNodes}
        activeNodeId={nodeId}
        headings={extractedHeadings}
        onSelectChapter={(selectedId) => {
          setIsOutlineDrawerVisible(false);
          onSelectChapter?.(selectedId);
        }}
        onSelectHeading={handleJumpToHeading}
        onCreateChapter={(newTitle, parentId) => {
          onCreateChapter?.(newTitle, parentId);
        }}
        onPromoteHeadingToOutline={onPromoteHeadingToOutline}
        bookTitle={bookTitle}
      />

      {/* Word Diacritics / Harakat Modal */}
      <WordDiacriticsModal
        visible={isDiacriticsModalVisible}
        word={wordForDiacritics}
        onClose={() => setIsDiacriticsModalVisible(false)}
        onApply={handleApplyDiacritics}
      />

      {/* Scholarly Auto-Writing Assistant Modal */}
      <AutoWritingModal
        visible={isAutoWritingModalVisible}
        onClose={() => setIsAutoWritingModalVisible(false)}
        selectedText={getSelectedText()}
        fullContextText={getFullText()}
        onInsertText={handleInsertAutoWriting}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EDF1E8',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EDF1E8',
  },
  loadingText: {
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
    fontSize: 16,
  },
  header: {
    height: 50,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE5D7',
  },
  headerRight: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  navBtn: {
    padding: 6,
    minWidth: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnText: {
    fontSize: 18,
    color: '#163E2B',
    fontWeight: 'bold',
  },
  bookSelectorBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#EDF1E8',
    maxWidth: 120,
  },
  bookTitleText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#163E2B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  breadcrumbDivider: {
    fontSize: 12,
    color: '#5D6D65',
  },
  chapterSelectorBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#EDF1E8',
    maxWidth: 120,
  },
  chapterTitleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  headerActions: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 2,
  },
  actionIconBtn: {
    padding: 5,
    minWidth: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
  },
  actionIconBtnActive: {
    backgroundColor: '#EDF1E8',
  },
  actionIconText: {
    fontSize: 14,
    color: '#163E2B',
  },
  fontSettingText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#163E2B',
  },
  disabledBtn: {
    opacity: 0.3,
  },
  canvasContainer: {
    flex: 1,
    backgroundColor: '#EDF1E8',
  },
  editorMainArea: {
    flex: 1,
    backgroundColor: '#EDF1E8',
  },
  editorScrollView: {
    flex: 1,
    backgroundColor: '#EDF1E8',
  },
  editorScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 100,
    backgroundColor: '#EDF1E8',
  },
  textInput: {
    flex: 1,
    minHeight: 500,
    color: '#18221E',
    textAlign: 'right',
    backgroundColor: 'transparent',
    padding: 0,
    margin: 0,
  },
  bottomToolbarContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    zIndex: 100,
    elevation: 10,
  },
  bottomToolbarFloating: {
    paddingBottom: 76,
  },
  harakatContainer: {
    width: '100%',
    backgroundColor: '#FAFCF8',
    borderTopWidth: 1,
    borderTopColor: '#DCE5D7',
    paddingVertical: 4,
    zIndex: 101,
  },
  symbolCategoryRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF1E8',
  },
  symbolCategoryScroll: {
    alignItems: 'center',
    gap: 4,
  },
  symbolCategoryChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: '#F3F7EF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  symbolCategoryChipActive: {
    backgroundColor: '#163E2B',
    borderColor: '#163E2B',
  },
  symbolCategoryText: {
    fontSize: 11,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  symbolCategoryTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  harakatScroll: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
    gap: 5,
  },
  harakatBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    height: 32,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DCE5D7',
    minWidth: 34,
  },
  harakatChar: {
    fontSize: 15,
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  harakatDismissBtn: {
    paddingHorizontal: 8,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  harakatDismissText: {
    fontSize: 13,
    color: '#5D6D65',
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  modalHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE5D7',
    paddingBottom: 10,
  },
  overflowMenuItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF1E8',
    alignItems: 'flex-start',
  },
  overflowMenuItemText: {
    fontSize: 16,
    color: '#163E2B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#18221E',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  modalCloseText: {
    fontSize: 16,
    color: '#5D6D65',
    padding: 4,
  },
  modalLabel: {
    fontSize: 13,
    marginTop: 12,
    marginBottom: 8,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'right',
  },
  fontList: {
    maxHeight: 140,
  },
  fontItem: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE5D7',
  },
  fontItemSelected: {
    backgroundColor: '#EDF1E8',
  },
  fontItemText: {
    fontSize: 14,
    color: '#18221E',
  },
  fontCheck: {
    color: '#163E2B',
    fontWeight: 'bold',
  },
  sizeAdjuster: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  adjustBtn: {
    padding: 10,
    backgroundColor: '#F3F7EF',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  adjustBtnText: {
    fontSize: 18,
    color: '#18221E',
    fontWeight: 'bold',
  },
  bookSelectItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#F3F7EF',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#DCE5D7',
  },
  bookSelectItemActive: {
    borderColor: '#163E2B',
    backgroundColor: '#EDF1E8',
  },
  bookSelectItemContent: {
    flex: 1,
    alignItems: 'flex-end',
  },
  bookSelectTitle: {
    fontSize: 14,
    color: '#18221E',
    fontWeight: 'bold',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  bookSelectTitleActive: {
    color: '#163E2B',
  },
  bookSelectAuthor: {
    fontSize: 11,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
    marginTop: 2,
  },
  activeCheck: {
    color: '#163E2B',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 10,
  },
  createNewBookBtn: {
    marginTop: 8,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#163E2B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createNewBookText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
    fontFamily: 'Noto Nastaliq Urdu',
  },
});
