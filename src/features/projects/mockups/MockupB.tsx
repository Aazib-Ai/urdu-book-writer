import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const ProjectLibraryScreenMockupB = () => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Welcome / Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroHeader}>
            <View>
              <Text style={styles.greeting}>خوش آمدید، عازب</Text>
              <Text style={styles.subtitle}>اپنی نئی کتاب شروع کریں</Text>
            </View>
            <View style={styles.actionIcons}>
              <TouchableOpacity>
                <Text style={styles.icon}>⚙️</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={styles.icon}>Backup</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={styles.icon}>Restore</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={styles.icon}>Import</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.heroFooter}>
            <TouchableOpacity style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>+ نئی کتاب بنائیں</Text>
            </TouchableOpacity>
            <Text style={styles.statsChip}>3 کتب • 18 ابواب</Text>
          </View>
        </View>

        {/* Filter & Search Bar */}
        <View style={styles.filterSearchRow}>
          <View style={styles.searchBar}>
            <Text style={styles.icon}>🔍</Text>
            <Text style={styles.searchText}>Search...</Text>
            <Text style={styles.icon}>✕</Text>
          </View>
        </View>
        <View style={styles.filterChips}>
          <Text style={[styles.chip, styles.chipActive]}>تمام کتب</Text>
          <Text style={styles.chip}>حالیہ</Text>
          <Text style={styles.chip}>مکمل</Text>
        </View>

        {/* Project Cards (Dense List) */}
        <FlatList
          data={[1, 2, 3]}
          keyExtractor={(item) => item.toString()}
          renderItem={({ item }) => (
            <View style={styles.bookCardRow}>
              <View style={styles.bookCover}>
                <Text style={styles.bookCoverTitle}>کتاب</Text>
              </View>
              <View style={styles.bookInfo}>
                <Text style={styles.bookTitle}>کتاب کا نام</Text>
                <Text style={styles.authorName}>Aazib</Text>
                <View style={styles.bookMeta}>
                  <Text style={styles.pagePresetBadge}>DEMY-8VO</Text>
                  <Text style={styles.date}>Last modified 2h ago</Text>
                </View>
              </View>
              <Text style={styles.overflowMenu}>⋮</Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#000000' },
  container: { flex: 1, backgroundColor: '#000000', padding: 16 },
  heroSection: { marginBottom: 24, gap: 16 },
  heroHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting: { fontSize: 24, color: '#FFFFFF', fontWeight: 'bold' },
  subtitle: { fontSize: 14, color: '#A0A0A0' },
  actionIcons: { flexDirection: 'row', gap: 12 },
  icon: { color: '#FFFFFF' },
  heroFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  primaryButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 0,
  },
  primaryButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  statsChip: { color: '#A0A0A0', fontSize: 12 },
  filterSearchRow: { marginBottom: 12 },
  searchBar: {
    flexDirection: 'row',
    borderColor: '#333',
    borderWidth: 1,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchText: { color: '#A0A0A0' },
  filterChips: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  chip: {
    color: '#A0A0A0',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderColor: '#333',
    borderWidth: 1,
  },
  chipActive: { color: '#FFFFFF', borderColor: '#10B981', borderWidth: 1 },
  bookCardRow: {
    flexDirection: 'row',
    borderColor: '#333',
    borderWidth: 1,
    padding: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  bookCover: {
    width: 40,
    height: 60,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  bookCoverTitle: { color: '#FFFFFF', fontSize: 10 },
  bookInfo: { flex: 1, gap: 4 },
  bookTitle: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  authorName: { color: '#A0A0A0', fontSize: 12 },
  bookMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pagePresetBadge: {
    color: '#10B981',
    fontSize: 10,
    borderColor: '#10B981',
    borderWidth: 1,
    paddingHorizontal: 4,
  },
  date: { color: '#555', fontSize: 10 },
  overflowMenu: { color: '#FFFFFF', padding: 8 },
});
