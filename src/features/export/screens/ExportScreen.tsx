import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { ExportService } from '../services/export-service';
import { PageScene } from '../../../domain/pagination/page-scene';
import { PdfExportOptions } from '../services/pdf-serializer';
import { tokens } from '../../../design-system/tokens';
import { toUrduDigits } from '../../../utils/numerals';

interface Props {
  scenes: PageScene[];
  onCancel: () => void;
  onSuccess: (uri: string) => void;
}

export const ExportScreen: React.FC<Props> = ({ scenes, onCancel, onSuccess }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [selectedQuality, setSelectedQuality] = useState<'press' | 'digital'>('press');

  const abortControllerRef = useRef<AbortController | null>(null);

  const handleExport = async (quality: 'press' | 'digital') => {
    setIsExporting(true);
    abortControllerRef.current = new AbortController();

    const options: PdfExportOptions = {
      quality,
      colorSpace: quality === 'press' ? 'cmyk' : 'rgb',
      includeBleed: quality === 'press',
      includeTrimMarks: quality === 'press',
    };

    const service = new ExportService();

    try {
      const uri = await service.exportToPdf(
        scenes,
        options,
        (prog) => {
          setProgress(prog.progress);
          const msgUrdu =
            prog.phase === 'preparing'
              ? 'پی ڈی ایف انجن کی تیاری...'
              : prog.phase === 'rendering-pages'
                ? 'صفحات کی طباعتی تشکیل...'
                : 'فائل کو محفوظ کیا جا رہا ہے...';
          setMessage(msgUrdu);
        },
        abortControllerRef.current.signal,
      );

      onSuccess(uri);
    } catch (e: unknown) {
      const errorMsg = e instanceof Error ? e.message : 'Unknown error';
      if (errorMsg !== 'Export cancelled') {
        Alert.alert('ایکسپورٹ ناکام', errorMsg);
      }
    } finally {
      setIsExporting(false);
      abortControllerRef.current = null;
    }
  };

  const cancelExport = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    onCancel();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.backButton}>
          <Text style={styles.backButtonText}>بند کریں ✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>پی ڈی ایف ایکسپورٹ (PDF Export)</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {isExporting ? (
          <View style={styles.progressContainer}>
            <View style={styles.progressCard}>
              <ActivityIndicator size="large" color={tokens.colors.light.primary} />
              <Text style={styles.progressMessage}>{message}</Text>
              <Text style={styles.progressPercent}>{toUrduDigits(Math.round(progress * 100))}%</Text>

              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
              </View>

              <TouchableOpacity style={styles.cancelBtn} onPress={cancelExport}>
                <Text style={styles.cancelBtnText}>منسوخ کریں (Cancel)</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.optionsContainer}>
            <View style={styles.bookSummaryCard}>
              <Text style={styles.summaryTitle}>کتاب کی تفصیلات</Text>
              <Text style={styles.summaryText}>
                کل صفحات: {toUrduDigits(scenes.length)} صفحات
              </Text>
              <Text style={styles.summaryText}>
                پیمائش:{' '}
                {scenes[0]
                  ? `${Math.round(scenes[0].trimBox.width)} × ${Math.round(scenes[0].trimBox.height)} pt`
                  : 'معیاری'}
              </Text>
              <Text style={styles.summaryText}>
                حاشیہ:{' '}
                {scenes[0]?.borderStyle && scenes[0].borderStyle !== 'none'
                  ? 'شامل ہے'
                  : 'سادہ'}
              </Text>
            </View>

            <Text style={styles.sectionTitle}>پرنٹنگ پروفائل کا انتخاب کریں:</Text>

            <TouchableOpacity
              style={[
                styles.profileCard,
                selectedQuality === 'press' && styles.profileCardActive,
              ]}
              onPress={() => setSelectedQuality('press')}
            >
              <View style={styles.profileHeader}>
                <Text style={styles.profileTitle}>پریس ریڈی (Press Ready - CMYK & Bleeds)</Text>
                <View
                  style={[
                    styles.radioCircle,
                    selectedQuality === 'press' && styles.radioCircleActive,
                  ]}
                />
              </View>
              <Text style={styles.profileDesc}>
                پیشہ ورانہ پبلشرز اور پرنٹنگ پریس کے لیے موزوں۔ اس میں کٹائی کے مارجن (Bleed) اور اعلیٰ ریزولوشن ویکٹرز شامل ہیں۔
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.profileCard,
                selectedQuality === 'digital' && styles.profileCardActive,
              ]}
              onPress={() => setSelectedQuality('digital')}
            >
              <View style={styles.profileHeader}>
                <Text style={styles.profileTitle}>ڈیجیٹل اشاعت (Digital Sharing - RGB)</Text>
                <View
                  style={[
                    styles.radioCircle,
                    selectedQuality === 'digital' && styles.radioCircleActive,
                  ]}
                />
              </View>
              <Text style={styles.profileDesc}>
                موبائل، ٹیبلٹ اور آن لائن ای بک قارئین کے لیے ہلکی اور تیز فائل۔
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.exportSubmitButton}
              onPress={() => handleExport(selectedQuality)}
            >
              <Text style={styles.exportSubmitButtonText}>
                🚀 پی ڈی ایف برآمد کریں ({selectedQuality === 'press' ? 'Press Ready' : 'Digital'})
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    padding: 6,
  },
  backButtonText: {
    fontSize: 13,
    color: '#64748B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  progressContainer: {
    paddingTop: 60,
    alignItems: 'center',
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
  },
  progressMessage: {
    fontSize: 14,
    color: '#1E293B',
    marginTop: 16,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  progressPercent: {
    fontSize: 32,
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
    marginTop: 8,
  },
  progressBarBg: {
    width: '100%',
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 16,
    marginBottom: 24,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: tokens.colors.light.primary,
  },
  cancelBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#FEE2E2',
  },
  cancelBtnText: {
    color: '#DC2626',
    fontWeight: 'bold',
    fontSize: 13,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  optionsContainer: {
    gap: 16,
  },
  bookSummaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  summaryText: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 4,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 8,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  profileCardActive: {
    borderColor: tokens.colors.light.primary,
    backgroundColor: '#F0FDF4',
  },
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  profileTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
    fontFamily: 'Noto Nastaliq Urdu',
    flex: 1,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
  },
  radioCircleActive: {
    borderColor: tokens.colors.light.primary,
    backgroundColor: tokens.colors.light.primary,
  },
  profileDesc: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  exportSubmitButton: {
    backgroundColor: tokens.colors.light.primary,
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 12,
    elevation: 3,
  },
  exportSubmitButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    fontFamily: 'Noto Nastaliq Urdu',
  },
});
