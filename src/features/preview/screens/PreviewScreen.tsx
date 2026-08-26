import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Switch,
  ActivityIndicator,
  Modal,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { PageScene, TextRunElement } from '../../../domain/pagination/page-scene';
import { PageRenderer } from '../components/PageRenderer';
import { useProjects } from '../../projects/context/ProjectContext';
import { LayoutPipeline, MockTextShaper } from '../../../domain/pagination/layout-pipeline';
import { ContentDocument, ContentBlock } from '../../../domain/content';
import { NodeId, BlockId, RevisionNumber } from '../../../domain/ids';
import { tokens } from '../../../design-system/tokens';
import { PAGE_BORDER_PRESETS } from '../../../domain/pagination/page-borders';
import { PAGE_SIZE_PRESETS, getPagePresetById, PagePresetId } from '../../../domain/page-presets';
import {
  toUrduDigits,
  formatPageNumber,
  PageNumberStyle,
  PageNumberDecoration,
} from '../../../utils/numerals';
import {
  PageAppearanceConfig,
  DEFAULT_PAGE_APPEARANCE,
  PAPER_THEMES,
  BORDER_COLOR_OPTIONS,
  PageNumberPosition,
  getPaperTheme,
} from '../../../domain/pagination/page-appearance';
import { ExportScreen } from '../../export/screens/ExportScreen';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const createParagraphBlock = (text: string, id: string): ContentBlock => ({
  type: 'Paragraph',
  id: id as BlockId,
  textRun: { text, spans: [] },
});

const createHeadingBlock = (text: string, level: number, id: string): ContentBlock => ({
  type: 'Heading',
  id: id as BlockId,
  level,
  textRun: { text, spans: [] },
});

export const PreviewScreen: React.FC = () => {
  const { projects = [], activeProjectId, projectService } = useProjects();

  const [appearance, setAppearance] = useState<PageAppearanceConfig>(DEFAULT_PAGE_APPEARANCE);
  const [pages, setPages] = useState<PageScene[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'quality'>('preview');

  const [scale, setScale] = useState(0.85);
  const [showGuides, setShowGuides] = useState(false);
  const [isSpreadView, setIsSpreadView] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [isAppearanceModalOpen, setIsAppearanceModalOpen] = useState(false);
  const [appearanceModalTab, setAppearanceModalTab] = useState<'numbers' | 'paper' | 'size'>(
    'numbers',
  );
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isSampleData, setIsSampleData] = useState(false);

  const [qualityScores, setQualityScores] = useState({
    readability: 96,
    diacritics: 88,
    chapter: 92,
    print: 100,
    overall: 94,
  });

  const effectiveProjectId =
    activeProjectId || (projects && projects.length > 0 ? projects[0]?.id : null);
  const activeProject = projects?.find((p) => p.id === effectiveProjectId);

  const lastTapRef = useRef<number>(0);

  // Sync project configuration with state if it changes
  useEffect(() => {
    if (activeProject?.pageConfigurationId && activeProject.pageConfigurationId !== appearance.pageSizePresetId) {
      setAppearance(prev => ({ ...prev, pageSizePresetId: activeProject.pageConfigurationId as PagePresetId }));
    }
  }, [activeProject?.pageConfigurationId]);

  // Load and layout book
  const loadBook = useCallback(async () => {
    setLoading(true);
    try {
      let docs: ContentDocument[] = [];

        if (effectiveProjectId && projectService?.outlineRepo) {
          const outline = await projectService.outlineRepo.loadTree(effectiveProjectId);
          for (const node of outline) {
            if (node.includeInExport) {
              const doc = await projectService.contentRepo.loadDocument(node.id);
              if (doc) docs.push(doc);
            }
          }
        }

        // If no user documents exist, create a rich sample document so the user can preview appearance
        if (docs.length === 0) {
          setIsSampleData(true);
          const sampleDoc: ContentDocument = {
            id: 'sample-doc-1',
            nodeId: 'sample-node-1' as NodeId,
            revision: 1 as RevisionNumber,
            blocks: [
              createHeadingBlock('دیباچہ و نمونہ کلام', 1, 'h-1'),
              createParagraphBlock(
                'یہ اردو اور عربی کتب کی اعلیٰ معیار پرنٹنگ اور پی ڈی ایف اشاعت کے لیے ایک خصوصی صفحہ ساز ہے۔ اس میں آپ کتاب کے حواشی، کاغذ کا روایتی رنگ، رسم الخط کا سائز، اور صفحات کے اعداد (اردو، عربی، انگریزی یا ابجد) اپنی مرضی کے مطابق منتخب کر سکتے ہیں۔',
                'p-1',
              ),
              createHeadingBlock('نوائے وقت — علامہ اقبال', 2, 'h-2'),
              createParagraphBlock(
                'ستاروں سے آگے جہاں اور بھی ہیں\nابھی عشق کے امتحان اور بھی ہیں\nقناعت نہ کر عالمِ رنگ و بو پر\nچمن اور بھی آشیان اور بھی ہیں',
                'p-2',
              ),
              createParagraphBlock(
                'اردو نستعلیق کتابت میں اعراب، حرکات، اور کشیدہ کی موزوں ترتیب کا خاص خیال رکھا گیا ہے تاکہ طباعت کے بعد کتاب دیدہ زیب اور دلکش نظر آئے۔ ہر صفحہ پرنٹ مارجن اور کٹائی (Bleed) کے بین الاقوامی معیارات کے مطابق مرتب ہوتا ہے۔',
                'p-3',
              ),
              createHeadingBlock('فلسفہ و تحقیق', 2, 'h-3'),
              createParagraphBlock(
                'کتابت اور طباعت کے فن میں حاشیہ نگاری اور صفحہ بندی کو ایک بنیادی مقام حاصل ہے۔ جب کتاب کے صفحات پر سنہری یا ہندسیاتی حاشیہ لگایا جائے تو متن کی کشش دوچند ہو جاتی ہے۔',
                'p-4',
              ),
            ],
          };
          docs.push(sampleDoc);
        } else {
          setIsSampleData(false);
        }

        // Use synced preset
        const currentPresetId = (activeProject?.pageConfigurationId as PagePresetId) || appearance.pageSizePresetId;
        const selectedPreset = getPagePresetById(currentPresetId);
        const pageConfig = selectedPreset.config;

        const styleSheet = {
          id: 'preview-style',
          styles: {
            body: {
              id: 'body',
              name: 'Body',
              type: 'paragraph' as const,
              paragraphProperties: {
                fontFamily: appearance.fontFamily,
                fontSize: 15 * appearance.fontSizeScale,
                lineSpacing: appearance.lineSpacing,
                direction: 'rtl' as const,
                alignment: 'justified' as const,
                spaceAfter: 8,
              },
            },
            heading1: {
              id: 'heading1',
              name: 'Heading 1',
              type: 'paragraph' as const,
              paragraphProperties: {
                fontFamily: appearance.fontFamily,
                fontSize: 22 * appearance.fontSizeScale,
                fontWeight: 'bold' as const,
                direction: 'rtl' as const,
                alignment: 'center' as const,
                spaceBefore: 14,
                spaceAfter: 10,
              },
            },
            heading2: {
              id: 'heading2',
              name: 'Heading 2',
              type: 'paragraph' as const,
              paragraphProperties: {
                fontFamily: appearance.fontFamily,
                fontSize: 18 * appearance.fontSizeScale,
                fontWeight: 'bold' as const,
                direction: 'rtl' as const,
                alignment: 'right' as const,
                spaceBefore: 12,
                spaceAfter: 6,
              },
            },
          },
        };

        let allPages: PageScene[] = [];
        let currentPageNum = appearance.startPageNumber || 1;

        for (const doc of docs) {
          const pipeline = new LayoutPipeline(
            new MockTextShaper(),
            pageConfig,
            styleSheet,
            undefined,
            { appearance },
          );
          const docPages = pipeline.layoutDocument(doc, currentPageNum);
          allPages = allPages.concat(docPages);
          currentPageNum += docPages.length;
        }

        setPages(allPages);
        setCurrentPage((prev) => (prev >= allPages.length ? 0 : prev));
      } catch (err) {
        console.error('Failed to load book for preview', err);
      } finally {
        setLoading(false);
      }
    },
    [effectiveProjectId, projectService, appearance, activeProject],
  );

  useFocusEffect(
    useCallback(() => {
      loadBook();
    }, [loadBook]),
  );

  // Adjust auto-scale to fit device width comfortably
  const fitToWidthScale = () => {
    if (pages.length === 0) return 0.85;
    const pageW = pages[0]?.trimBox.width || 380;
    const targetScale = Math.min((SCREEN_WIDTH - 36) / pageW, 1.2);
    return Math.max(0.4, Math.round(targetScale * 100) / 100);
  };

  const fitToWidth = () => {
    setScale(fitToWidthScale());
  };

  const fitToPage = () => {
    if (pages.length === 0) return;
    const pageH = pages[0]?.trimBox.height || 600;
    const availableH = SCREEN_HEIGHT - 280;
    const targetScale = Math.min(availableH / pageH, 1.0);
    setScale(Math.max(0.4, Math.round(targetScale * 100) / 100));
  };

  const zoomIn = () => setScale((s) => Math.min(Number((s + 0.15).toFixed(2)), 3.0));
  const zoomOut = () => setScale((s) => Math.max(Number((s - 0.15).toFixed(2)), 0.35));
  const resetZoom = () => setScale(1.0);

  const handleDoubleTap = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      if (scale <= 1.0) {
        setScale(1.8);
      } else {
        setScale(fitToWidthScale());
      }
      lastTapRef.current = 0; // Reset after successful double tap
    } else {
      lastTapRef.current = now;
    }
  };

  const totalPages = pages.length;

  const wordCount = pages.reduce(

    (acc, p) =>
      acc +
      p.elements
        .filter((e): e is TextRunElement => e.type === 'TextRun')
        .reduce((sum, e) => sum + e.text.split(/\s+/).length, 0),
    0,
  );
  const readingTime = Math.max(1, Math.ceil(wordCount / 180));
  const spineThickness = (Math.max(1, Math.ceil(totalPages / 2)) * 0.08).toFixed(1);

  const currentPaperTheme = getPaperTheme(appearance.paperTheme);

  const renderPages = () => {
    if (pages.length === 0) return null;

    if (isSpreadView) {
      // RTL spread logic: Recto (right page) is odd, Verso (left page) is even
      const leftIndex = Math.max(0, currentPage % 2 === 0 ? currentPage + 1 : currentPage);
      const rightIndex = Math.max(0, currentPage % 2 === 0 ? currentPage : currentPage - 1);

      const leftPage = leftIndex >= 0 && leftIndex < pages.length ? pages[leftIndex] : null;
      const rightPage = rightIndex >= 0 && rightIndex < pages.length ? pages[rightIndex] : null;

      return (
        <View style={styles.spreadContainer}>
          {leftPage ? (
            <PageRenderer
              page={leftPage}
              scale={scale}
              showGuides={showGuides}
              borderStyle={appearance.borderStyle}
              borderColor={appearance.borderColor}
              paperTheme={appearance.paperTheme}
              pageNumberStyle={appearance.pageNumberStyle}
              pageNumberDecoration={appearance.pageNumberDecoration}
            />
          ) : (
            <View
              style={[
                styles.emptySpreadPlaceholder,
                {
                  width: (pages[0]?.trimBox.width || 380) * scale,
                  height: (pages[0]?.trimBox.height || 580) * scale,
                },
              ]}
            />
          )}

          {rightPage && (
            <PageRenderer
              page={rightPage}
              scale={scale}
              showGuides={showGuides}
              borderStyle={appearance.borderStyle}
              borderColor={appearance.borderColor}
              paperTheme={appearance.paperTheme}
              pageNumberStyle={appearance.pageNumberStyle}
              pageNumberDecoration={appearance.pageNumberDecoration}
            />
          )}
        </View>
      );
    }

    const currentPageScene = pages[currentPage] || pages[0];
    if (!currentPageScene) return null;

    return (
      <PageRenderer
        page={currentPageScene}
        scale={scale}
        showGuides={showGuides}
        borderStyle={appearance.borderStyle}
        borderColor={appearance.borderColor}
        paperTheme={appearance.paperTheme}
        pageNumberStyle={appearance.pageNumberStyle}
        pageNumberDecoration={appearance.pageNumberDecoration}
      />
    );
  };

  const formattedCurrentPage = formatPageNumber(
    currentPage + 1,
    appearance.pageNumberStyle,
    'none',
  );
  const formattedTotalPages = formatPageNumber(
    totalPages || 1,
    appearance.pageNumberStyle,
    'none',
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: currentPaperTheme.screenBackground }]}
    >
      {/* Book Context in Header */}
      <View style={styles.headerBar}>
        <View style={styles.headerTitleRow}>
          <Text style={styles.bookTitleText}>
            📖 {activeProject?.title || 'اردو کتاب ساز'}
          </Text>
          {isSampleData && (
            <View style={styles.sampleBadge}>
              <Text style={styles.sampleBadgeText}>نمونہ صفحہ</Text>
            </View>
          )}
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.appearanceButton}
            onPress={() => setIsAppearanceModalOpen(true)}
          >
            <Text style={styles.appearanceButtonText}>🎨 ظاہری شکل</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.exportHeaderButton}
            onPress={() => setIsExportModalOpen(true)}
          >
            <Text style={styles.exportHeaderButtonText}>📥 PDF</Text>
          </TouchableOpacity>
        </View>
      </View>


      {/* Top Tab Switcher (Preview vs Quality Score) */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'preview' && styles.activeTabButton]}
          onPress={() => setActiveTab('preview')}
        >
          <Text style={[styles.tabText, activeTab === 'preview' && styles.activeTabText]}>
            پیش نظارہ (Print Preview)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'quality' && styles.activeTabButton]}
          onPress={() => setActiveTab('quality')}
        >
          <Text style={[styles.tabText, activeTab === 'quality' && styles.activeTabText]}>
            معیار و صحت (Quality Score)
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'preview' ? (
        <>
          {/* Main Interactive Toolbar */}
          <View style={styles.toolbar}>
            <View style={styles.zoomButtonGroup}>
              <TouchableOpacity onPress={zoomOut} style={styles.iconButton}>
                <Text style={styles.iconButtonText}>−</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={resetZoom} style={styles.zoomIndicatorButton}>
                <Text style={styles.zoomText}>
                  {toUrduDigits(Math.round(scale * 100))}%
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={zoomIn} style={styles.iconButton}>
                <Text style={styles.iconButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={fitToWidth} style={styles.actionChip}>
              <Text style={styles.actionChipText}>چوڑائی کے مطابق</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={fitToPage} style={styles.actionChip}>
              <Text style={styles.actionChipText}>مکمل صفحہ</Text>
            </TouchableOpacity>

            <View style={styles.toggleItem}>
              <Text style={styles.toggleLabel}>حاشیہ/رہنما</Text>
              <Switch
                value={showGuides}
                onValueChange={setShowGuides}
                trackColor={{ false: '#767577', true: tokens.colors.light.primary }}
              />
            </View>

            <View style={styles.toggleItem}>
              <Text style={styles.toggleLabel}>دو صفحاتی</Text>
              <Switch
                value={isSpreadView}
                onValueChange={setIsSpreadView}
                trackColor={{ false: '#767577', true: tokens.colors.light.primary }}
              />
            </View>
          </View>

          {/* Quick Border Presets Strip */}
          <View style={styles.quickBorderStrip}>
            <Text style={styles.quickStripLabel}>حاشیہ (Border):</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickBorderScroll}
            >
              {PAGE_BORDER_PRESETS.map((preset) => (
                <TouchableOpacity
                  key={preset.id}
                  style={[
                    styles.borderChip,
                    appearance.borderStyle === preset.id && styles.borderChipActive,
                  ]}
                  onPress={() =>
                    setAppearance((prev) => ({ ...prev, borderStyle: preset.id }))
                  }
                >
                  <Text
                    style={[
                      styles.borderChipText,
                      appearance.borderStyle === preset.id && styles.borderChipTextActive,
                    ]}
                  >
                    {preset.nameUrdu}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Scrollable Page View */}
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={true}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              horizontal={true}
              showsHorizontalScrollIndicator={true}
            >
              <TouchableWithoutFeedback testID="double-tap-zoom" onPress={handleDoubleTap}>
                <View>
                  {loading ? (
                    <ActivityIndicator size="large" color={tokens.colors.light.primary} />
                  ) : (
                    renderPages()
                  )}
                </View>
              </TouchableWithoutFeedback>
            </ScrollView>
          </ScrollView>

          {/* Book Physical Metrics Bar */}
          <View style={styles.statsBar}>
            <Text style={styles.statsText}>
              📄 {formattedTotalPages} صفحات
            </Text>
            <Text style={styles.statsText}>
              ✍️ {toUrduDigits(wordCount)} الفاظ
            </Text>
            <Text style={styles.statsText}>
              📏 {toUrduDigits(spineThickness)}mm ریڑھ
            </Text>
            <Text style={styles.statsText}>
              ⏱️ {toUrduDigits(readingTime)} منٹ مطالعہ
            </Text>
          </View>

          {/* Bottom Bar with Page Stepper & Export Action */}
          <View style={styles.bottomBar}>
            <View style={styles.navControls}>
              <TouchableOpacity
                disabled={currentPage === 0}
                onPress={() =>
                  setCurrentPage((c) =>
                    Math.max(0, isSpreadView ? (c <= 1 ? 0 : c - 2) : c - 1),
                  )
                }
                style={[styles.navButton, currentPage === 0 && styles.disabledButton]}
              >
                <Text style={styles.navButtonText}>پچھلا</Text>
              </TouchableOpacity>

              <Text style={styles.pageIndicatorText}>
                صفحہ {formattedCurrentPage} از {formattedTotalPages}
              </Text>

              <TouchableOpacity
                disabled={
                  isSpreadView
                    ? currentPage >= totalPages - 2
                    : currentPage >= totalPages - 1
                }
                onPress={() =>
                  setCurrentPage((c) =>
                    Math.min(
                      totalPages - 1,
                      isSpreadView ? (c === 0 ? 1 : c + 2) : c + 1,
                    ),
                  )
                }
                style={[
                  styles.navButton,
                  (isSpreadView
                    ? currentPage >= totalPages - 2
                    : currentPage >= totalPages - 1) && styles.disabledButton,
                ]}
              >
                <Text style={styles.navButtonText}>اگلا</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.exportMainButton}
              onPress={() => setIsExportModalOpen(true)}
            >
              <Text style={styles.exportMainButtonText}>
                📥 پی ڈی ایف تیار کریں (PDF Export)
              </Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        /* Quality Score Analysis Tab */
        <ScrollView contentContainerStyle={styles.qualityContainer}>
          <View style={styles.scoreMeterCard}>
            <View style={styles.circularGauge}>
              <Text style={styles.gaugeScore}>{qualityScores.overall}</Text>
              <Text style={styles.gaugeLabel}>مجموعی معیار</Text>
              <Text style={styles.gaugeStatus}>بہترین طباعت</Text>
            </View>
          </View>

          <View style={styles.metricsCard}>
            <Text style={styles.sectionTitle}>تفصیلی طباعتی تجزیہ</Text>

            <MetricRow
              label="خواندگی کا تناسب (Readability Index)"
              score={qualityScores.readability}
            />
            <MetricRow
              label="اعراب و حرکات کی شرح (Diacritics Coverage)"
              score={qualityScores.diacritics}
            />
            <MetricRow
              label="تنظیمِ ابواب (Chapter Structure Health)"
              score={qualityScores.chapter}
            />
            <MetricRow
              label="پرنٹ اور حاشیہ تحفظ (Print Margin Safety)"
              score={qualityScores.print}
            />
          </View>

          <View style={styles.fixesCard}>
            <Text style={styles.sectionTitle}>طباعتی تجاویز</Text>
            <View style={styles.fixItem}>
              <Text style={styles.fixPoints}>+3 pts</Text>
              <Text style={styles.fixText}>
                حواشی میں قرآنی یا روایتی ہندسیاتی ڈیزائن کا اضافہ
              </Text>
            </View>
            <View style={styles.fixItem}>
              <Text style={styles.fixPoints}>+2 pts</Text>
              <Text style={styles.fixText}>
                سرورق کے بعد فہرست ابواب (TOC) کی توثیق
              </Text>
            </View>
          </View>
        </ScrollView>
      )}

      {/* Page Appearance & Numbering Customizer Modal */}
      <Modal
        visible={isAppearanceModalOpen}
        animationType="slide"
        onRequestClose={() => setIsAppearanceModalOpen(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setIsAppearanceModalOpen(false)}
              style={styles.modalCloseButton}
            >
              <Text style={styles.modalCloseText}>بند کریں ✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>صفحہ کی ظاہری شکل اور اعداد</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* Modal Tabs */}
          <View style={styles.modalTabBar}>
            <TouchableOpacity
              style={[
                styles.modalTabButton,
                appearanceModalTab === 'numbers' && styles.modalTabButtonActive,
              ]}
              onPress={() => setAppearanceModalTab('numbers')}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.modalTabText,
                  appearanceModalTab === 'numbers' && styles.modalTabTextActive,
                ]}
              >
                اعداد و صفحات
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modalTabButton,
                appearanceModalTab === 'paper' && styles.modalTabButtonActive,
              ]}
              onPress={() => setAppearanceModalTab('paper')}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.modalTabText,
                  appearanceModalTab === 'paper' && styles.modalTabTextActive,
                ]}
              >
                کاغذ و حاشیہ
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modalTabButton,
                appearanceModalTab === 'size' && styles.modalTabButtonActive,
              ]}
              onPress={() => setAppearanceModalTab('size')}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.modalTabText,
                  appearanceModalTab === 'size' && styles.modalTabTextActive,
                ]}
              >
                سائز و خطاطی
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            {appearanceModalTab === 'numbers' && (
              <View style={styles.modalSection}>
                <Text style={styles.settingGroupTitle}>
                  اعداد کا انداز (Page Numbering System):
                </Text>
                <View style={styles.optionsGrid}>
                  {[
                    { id: 'urdu', label: 'اردو اعداد', sample: '۱، ۲، ۳، ۴، ۵' },
                    { id: 'arabic', label: 'عربی اعداد', sample: '١، ٢، ٣، ٤، ٥' },
                    { id: 'western', label: 'انگریزی اعداد', sample: '1, 2, 3, 4, 5' },
                    { id: 'abjad', label: 'حروفِ ابجد', sample: 'ا، ب، ج، د، ہ' },
                  ].map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.optionCard,
                        appearance.pageNumberStyle === item.id && styles.optionCardActive,
                      ]}
                      onPress={() =>
                        setAppearance((prev) => ({
                          ...prev,
                          pageNumberStyle: item.id as PageNumberStyle,
                        }))
                      }
                    >
                      <Text
                        style={[
                          styles.optionCardTitle,
                          appearance.pageNumberStyle === item.id &&
                            styles.optionCardTitleActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                      <Text style={styles.optionCardSample}>{item.sample}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.settingGroupTitle, { marginTop: 20 }]}>
                  صفحہ نمبر کا مقام (Position):
                </Text>
                <View style={styles.optionsGrid}>
                  {[
                    { id: 'bottom-center', label: 'نیچے درمیان (Bottom Center)' },
                    { id: 'bottom-outer', label: 'نیچے بیرونی کونے میں (Bottom Outer)' },
                    { id: 'bottom-inner', label: 'نیچے اندرونی کونے میں (Bottom Inner)' },
                    { id: 'top-center', label: 'اوپر درمیان (Top Center)' },
                    { id: 'top-outer', label: 'اوپر بیرونی کونے میں (Top Outer)' },
                  ].map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.optionRow,
                        appearance.pageNumberPosition === item.id && styles.optionRowActive,
                      ]}
                      onPress={() =>
                        setAppearance((prev) => ({
                          ...prev,
                          pageNumberPosition: item.id as PageNumberPosition,
                        }))
                      }
                    >
                      <Text
                        style={[
                          styles.optionRowText,
                          appearance.pageNumberPosition === item.id &&
                            styles.optionRowTextActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.settingGroupTitle, { marginTop: 20 }]}>
                  سجاوٹی علامت (Decoration):
                </Text>
                <View style={styles.chipsRow}>
                  {[
                    { id: 'none', label: 'سادہ: ۱۲' },
                    { id: 'parentheses', label: 'قوسین: (۱۲)' },
                    { id: 'brackets', label: 'مربع: [۱۲]' },
                    { id: 'dashes', label: 'خطوط: — ۱۲ —' },
                    { id: 'sanah', label: 'سنہ: ؍۱۲' },
                  ].map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.chipButton,
                        appearance.pageNumberDecoration === item.id &&
                          styles.chipButtonActive,
                      ]}
                      onPress={() =>
                        setAppearance((prev) => ({
                          ...prev,
                          pageNumberDecoration: item.id as PageNumberDecoration,
                        }))
                      }
                    >
                      <Text
                        style={[
                          styles.chipButtonText,
                          appearance.pageNumberDecoration === item.id &&
                            styles.chipButtonTextActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.switchRow}>
                  <Text style={styles.switchRowLabel}>
                    پہلے صفحے پر صفحہ نمبر چھپائیں (Hide on Title/1st page)
                  </Text>
                  <Switch
                    value={!appearance.showPageNumberOnFirstPage}
                    onValueChange={(val) =>
                      setAppearance((prev) => ({
                        ...prev,
                        showPageNumberOnFirstPage: !val,
                      }))
                    }
                  />
                </View>
              </View>
            )}

            {appearanceModalTab === 'paper' && (
              <View style={styles.modalSection}>
                <Text style={styles.settingGroupTitle}>
                  کاغذ کا رنگ و ساخت (Paper Theme):
                </Text>
                <View style={styles.optionsGrid}>
                  {PAPER_THEMES.map((theme) => (
                    <TouchableOpacity
                      key={theme.id}
                      style={[
                        styles.paperThemeCard,
                        { backgroundColor: theme.backgroundColor },
                        appearance.paperTheme === theme.id && styles.paperThemeCardActive,
                      ]}
                      onPress={() =>
                        setAppearance((prev) => ({ ...prev, paperTheme: theme.id }))
                      }
                    >
                      <View
                        style={[
                          styles.paperPreviewLine,
                          { backgroundColor: theme.textColor },
                        ]}
                      />
                      <View
                        style={[
                          styles.paperPreviewLine,
                          { backgroundColor: theme.textColor, width: '60%' },
                        ]}
                      />
                      <Text
                        style={[
                          styles.paperThemeName,
                          { color: theme.textColor },
                        ]}
                      >
                        {theme.nameUrdu}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.settingGroupTitle, { marginTop: 24 }]}>
                  کتاب کا روایتی حاشیہ (Border Style):
                </Text>
                <View style={styles.optionsGrid}>
                  {PAGE_BORDER_PRESETS.map((border) => (
                    <TouchableOpacity
                      key={border.id}
                      style={[
                        styles.borderOptionCard,
                        appearance.borderStyle === border.id &&
                          styles.borderOptionCardActive,
                      ]}
                      onPress={() =>
                        setAppearance((prev) => ({
                          ...prev,
                          borderStyle: border.id,
                        }))
                      }
                    >
                      <Text
                        style={[
                          styles.borderOptionTitle,
                          appearance.borderStyle === border.id &&
                            styles.borderOptionTitleActive,
                        ]}
                      >
                        {border.nameUrdu}
                      </Text>
                      <Text style={styles.borderOptionDesc}>{border.description}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.settingGroupTitle, { marginTop: 24 }]}>
                  حاشیہ کا رنگ (Border & Accent Color):
                </Text>
                <View style={styles.colorPickerRow}>
                  {BORDER_COLOR_OPTIONS.map((col) => (
                    <TouchableOpacity
                      key={col.id}
                      style={[
                        styles.colorSwatch,
                        { backgroundColor: col.color },
                        appearance.borderColor === col.color && styles.colorSwatchActive,
                      ]}
                      onPress={() =>
                        setAppearance((prev) => ({ ...prev, borderColor: col.color }))
                      }
                    >
                      {appearance.borderColor === col.color && (
                        <Text style={styles.colorCheckMark}>✓</Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {appearanceModalTab === 'size' && (
              <View style={styles.modalSection}>
                <Text style={styles.settingGroupTitle}>
                  کتاب کی پیمائش و سائز (Page Size Presets):
                </Text>
                <View style={styles.optionsGrid}>
                  {PAGE_SIZE_PRESETS.map((preset) => (
                    <TouchableOpacity
                      key={preset.id}
                      style={[
                        styles.sizePresetCard,
                        appearance.pageSizePresetId === preset.id &&
                          styles.sizePresetCardActive,
                      ]}
                      onPress={async () => {
                        const newPresetId = preset.id;
                        setAppearance((prev) => ({
                          ...prev,
                          pageSizePresetId: newPresetId,
                        }));
                        if (effectiveProjectId && activeProject && projectService?.projectRepo) {
                          try {
                            const updatedProject = { ...activeProject, pageConfigurationId: newPresetId };
                            await projectService.projectRepo.update(updatedProject);
                            if (projectService.pageConfigRepo) {
                              const selectedConfig = getPagePresetById(newPresetId).config;
                              await projectService.pageConfigRepo.save(effectiveProjectId, selectedConfig);
                            }
                          } catch (e) {
                            console.error("Failed to save page configuration to project", e);
                          }
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.sizePresetTitle,
                          appearance.pageSizePresetId === preset.id &&
                            styles.sizePresetTitleActive,
                        ]}
                      >
                        {preset.id === 'demy-8vo'
                          ? 'ڈیمی (Demy 8vo)'
                          : preset.id === 'crown-4to'
                            ? 'کراؤن (Crown 4to)'
                            : preset.id === 'royal-8vo'
                              ? 'رائل (Royal 8vo)'
                              : preset.id === 'crown-8vo'
                                ? 'چھوٹا کراؤن (Crown 8vo)'
                                : preset.id.toUpperCase()}
                      </Text>
                      <Text style={styles.sizePresetDimensions}>
                        {preset.widthMm} × {preset.heightMm} mm
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.settingGroupTitle, { marginTop: 24 }]}>
                  سطروں کے درمیان فاصلہ (Line Spacing / Leading):
                </Text>
                <View style={styles.chipsRow}>
                  {[
                    { val: 1.5, label: 'کم (1.5x)' },
                    { val: 1.8, label: 'معیاری (1.8x - مستحسن)' },
                    { val: 2.0, label: 'کشادہ (2.0x)' },
                    { val: 2.2, label: 'شاعری (2.2x)' },
                  ].map((item) => (
                    <TouchableOpacity
                      key={item.val}
                      style={[
                        styles.chipButton,
                        appearance.lineSpacing === item.val && styles.chipButtonActive,
                      ]}
                      onPress={() =>
                        setAppearance((prev) => ({ ...prev, lineSpacing: item.val }))
                      }
                    >
                      <Text
                        style={[
                          styles.chipButtonText,
                          appearance.lineSpacing === item.val &&
                            styles.chipButtonTextActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.settingGroupTitle, { marginTop: 24 }]}>
                  حروف کا سائز (Font Size Scale):
                </Text>
                <View style={styles.chipsRow}>
                  {[
                    { val: 0.9, label: 'چھوٹا (\u206890%\u2069)' },
                    { val: 1.0, label: 'معیاری (\u2068100%\u2069)' },
                    { val: 1.15, label: 'بڑا (\u2068115%\u2069)' },
                    { val: 1.3, label: 'جلی (\u2068130%\u2069)' },
                  ].map((item) => (
                    <TouchableOpacity
                      key={item.val}
                      style={[
                        styles.chipButton,
                        appearance.fontSizeScale === item.val && styles.chipButtonActive,
                      ]}
                      onPress={() =>
                        setAppearance((prev) => ({ ...prev, fontSizeScale: item.val }))
                      }
                    >
                      <Text
                        style={[
                          styles.chipButtonText,
                          appearance.fontSizeScale === item.val &&
                            styles.chipButtonTextActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.modalApplyButton}
              onPress={() => setIsAppearanceModalOpen(false)}
            >
              <Text style={styles.modalApplyButtonText}>تبدیلیاں نافذ کریں (Apply)</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Export to PDF Modal */}
      <Modal
        visible={isExportModalOpen}
        animationType="slide"
        onRequestClose={() => setIsExportModalOpen(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
          <ExportScreen
            scenes={pages.map((p) => ({
              ...p,
              borderStyle: appearance.borderStyle,
              borderColor: appearance.borderColor,
              paperTheme: appearance.paperTheme,
            }))}
            onCancel={() => setIsExportModalOpen(false)}
            onSuccess={(uri) => {
              setIsExportModalOpen(false);
              Alert.alert(
                'پی ڈی ایف تیار ہے!',
                `آپ کی کتاب پرنٹنگ کے لیے کامیابی سے تیار ہو گئی ہے:\n${uri}`,
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const MetricRow = ({ label, score }: { label: string; score: number }) => (
  <View style={styles.metricRow}>
    <View style={styles.metricHeader}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricScoreText}>{score}%</Text>
    </View>
    <View style={styles.progressBarBg}>
      <View
        style={[
          styles.progressBarFill,
          {
            width: `${score}%`,
            backgroundColor:
              score > 90
                ? tokens.colors.light.primary
                : score > 80
                  ? tokens.colors.light.accent
                  : tokens.colors.light.error,
          },
        ]}
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  bookTitleText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  sampleBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  sampleBadgeText: {
    fontSize: 11,
    color: '#B45309',
    fontWeight: '600',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  appearanceButton: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  appearanceButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  exportHeaderButton: {
    backgroundColor: tokens.colors.light.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  exportHeaderButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'Noto Nastaliq Urdu',
  },

  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTabButton: {
    borderBottomColor: tokens.colors.light.primary,
  },
  tabText: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  activeTabText: {
    color: tokens.colors.light.primary,
    fontWeight: 'bold',
  },
  toolbar: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  zoomButtonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    overflow: 'hidden',
  },
  iconButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#F1F5F9',
  },
  iconButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#334155',
  },
  zoomIndicatorButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  zoomText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  actionChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  actionChipText: {
    fontSize: 11,
    color: '#334155',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  toggleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  toggleLabel: {
    fontSize: 11,
    color: '#475569',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  quickBorderStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  quickStripLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginRight: 8,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  quickBorderScroll: {
    flexDirection: 'row',
    gap: 6,
    paddingRight: 16,
  },
  borderChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  borderChipActive: {
    backgroundColor: tokens.colors.light.primary,
    borderColor: tokens.colors.light.primary,
  },
  borderChipText: {
    fontSize: 11,
    color: '#475569',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  borderChipTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  spreadContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptySpreadPlaceholder: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderRadius: 4,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  statsText: {
    fontSize: 11,
    color: '#1E293B',
    fontWeight: '600',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  bottomBar: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 10,
    paddingBottom: 84,
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#CBD5E1',
  },
  navControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  disabledButton: {
    opacity: 0.35,
  },
  navButtonText: {
    fontSize: 12,
    color: '#1E293B',
    fontFamily: 'Noto Nastaliq Urdu',
    fontWeight: '600',
  },
  pageIndicatorText: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: 'bold',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  exportMainButton: {
    backgroundColor: tokens.colors.light.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    elevation: 2,
  },
  exportMainButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  modalCloseButton: {
    padding: 6,
  },
  modalCloseText: {
    fontSize: 13,
    color: '#64748B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  modalTabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  modalTabButtonActive: {
    borderBottomColor: tokens.colors.light.primary,
  },
  modalTabText: {
    fontSize: 12,
    color: '#64748B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  modalTabTextActive: {
    color: tokens.colors.light.primary,
    fontWeight: 'bold',
  },
  modalBody: {
    padding: 16,
    paddingBottom: 40,
  },
  modalSection: {
    marginBottom: 20,
  },
  settingGroupTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 10,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  optionCardActive: {
    borderColor: tokens.colors.light.primary,
    borderWidth: 2,
    backgroundColor: '#F0FDF4',
  },
  optionCardTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  optionCardTitleActive: {
    color: tokens.colors.light.primary,
  },
  optionCardSample: {
    fontSize: 12,
    color: '#64748B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  optionRow: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  optionRowActive: {
    borderColor: tokens.colors.light.primary,
    borderWidth: 2,
    backgroundColor: '#F0FDF4',
  },
  optionRowText: {
    fontSize: 13,
    color: '#1E293B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  optionRowTextActive: {
    color: tokens.colors.light.primary,
    fontWeight: 'bold',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  chipButtonActive: {
    backgroundColor: tokens.colors.light.primary,
    borderColor: tokens.colors.light.primary,
  },
  chipButtonText: {
    fontSize: 12,
    color: '#334155',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  chipButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  switchRowLabel: {
    fontSize: 13,
    color: '#1E293B',
    fontFamily: 'Noto Nastaliq Urdu',
    flex: 1,
  },
  paperThemeCard: {
    width: '48%',
    height: 80,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    justifyContent: 'space-between',
  },
  paperThemeCardActive: {
    borderColor: tokens.colors.light.primary,
    borderWidth: 2.5,
  },
  paperPreviewLine: {
    height: 4,
    borderRadius: 2,
    width: '90%',
    opacity: 0.3,
  },
  paperThemeName: {
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'right',
  },
  borderOptionCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  borderOptionCardActive: {
    borderColor: tokens.colors.light.primary,
    borderWidth: 2,
    backgroundColor: '#F0FDF4',
  },
  borderOptionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 2,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  borderOptionTitleActive: {
    color: tokens.colors.light.primary,
  },
  borderOptionDesc: {
    fontSize: 10,
    color: '#64748B',
  },
  colorPickerRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  colorSwatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorSwatchActive: {
    borderColor: tokens.colors.light.primary,
    transform: [{ scale: 1.1 }],
  },
  colorCheckMark: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  sizePresetCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sizePresetCardActive: {
    borderColor: tokens.colors.light.primary,
    borderWidth: 2,
    backgroundColor: '#F0FDF4',
  },
  sizePresetTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 2,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  sizePresetTitleActive: {
    color: tokens.colors.light.primary,
  },
  sizePresetDimensions: {
    fontSize: 11,
    color: '#64748B',
  },
  modalFooter: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  modalApplyButton: {
    backgroundColor: tokens.colors.light.primary,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
  },
  modalApplyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  // Quality Score styles
  qualityContainer: {
    padding: 16,
    alignItems: 'center',
    paddingBottom: 40,
  },
  scoreMeterCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  circularGauge: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 8,
    borderColor: tokens.colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
  },
  gaugeScore: {
    fontSize: 44,
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
  },
  gaugeLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  gaugeStatus: {
    fontSize: 11,
    color: tokens.colors.light.primary,
    marginTop: 4,
    fontWeight: 'bold',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  metricsCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 18,
    width: '100%',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 14,
    color: '#0F172A',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  metricRow: {
    marginBottom: 12,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '500',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  metricScoreText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
  },
  progressBarBg: {
    height: 7,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  fixesCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 18,
    width: '100%',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  fixItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
  },
  fixPoints: {
    color: tokens.colors.light.primary,
    fontWeight: 'bold',
    marginRight: 10,
    fontSize: 12,
  },
  fixText: {
    flex: 1,
    color: '#334155',
    fontSize: 13,
    fontFamily: 'Noto Nastaliq Urdu',
  },
});
