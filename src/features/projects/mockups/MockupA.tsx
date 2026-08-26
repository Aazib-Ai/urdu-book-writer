import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const ProjectLibraryScreenMockupA = () => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Welcome / Hero Section */}
        <View style={styles.heroSection}>
          <View>
            <Text style={styles.greeting}>خوش آمدید</Text>
            <Text style={styles.subtitle}>Turn thoughts into published Urdu books</Text>
          </View>
          <Text style={styles.statsChip}>3 کتب • 18 ابواب</Text>
        </View>

        {/* Top Action Bar */}
        <View style={styles.topActionBar}>
          <TouchableOpacity style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>+ نئی کتاب بنائیں</Text>
          </TouchableOpacity>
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

        {/* Filter & Search Bar */}
        <View style={styles.filterSearchRow}>
          <View style={styles.searchBar}>
            <Text style={styles.icon}>🔍</Text>
            <Text style={styles.searchText}>Search...</Text>
            <Text style={styles.icon}>✕</Text>
          </View>
          <View style={styles.filterChips}>
            <Text style={[styles.chip, styles.chipActive]}>تمام کتب</Text>
            <Text style={styles.chip}>حالیہ</Text>
            <Text style={styles.chip}>مکمل</Text>
          </View>
        </View>

        {/* Project Cards (Grid) */}
        <FlatList
          data={[1, 2, 3]}
          keyExtractor={(item) => item.toString()}
          numColumns={2}
          renderItem={({ item }) => (
            <View style={styles.bookCard}>
              <View style={styles.bookCover}>
                <Text style={styles.bookCoverTitle}>Book {item}</Text>
              </View>
              <View style={styles.bookInfo}>
                <Text style={styles.bookTitle}>کتاب کا نام</Text>
                <Text style={styles.authorName}>Aazib</Text>
                <Text style={styles.pagePresetBadge}>DEMY-8VO</Text>
                <Text style={styles.date}>Last modified 2h ago</Text>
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
  heroSection: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  greeting: { fontSize: 28, color: '#FFFFFF', fontWeight: 'bold' },
  subtitle: { fontSize: 14, color: '#A0A0A0' },
  statsChip: { color: '#FFFFFF', fontSize: 12, padding: 4, borderColor: '#333', borderWidth: 1 },
  topActionBar: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  primaryButton: { backgroundColor: '#10B981', padding: 12 },
  primaryButtonText: { color: '#FFFFFF', fontWeight: 'bold' },
  actionIcons: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  icon: { color: '#FFFFFF' },
  filterSearchRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  searchBar: {
    flexDirection: 'row',
    borderColor: '#333',
    borderWidth: 1,
    padding: 8,
    flex: 1,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchText: { color: '#A0A0A0' },
  filterChips: { flexDirection: 'row', gap: 8 },
  chip: { color: '#A0A0A0', padding: 8, borderColor: '#333', borderWidth: 1 },
  chipActive: { color: '#FFFFFF', borderColor: '#10B981', borderWidth: 1 },
  bookCard: { flex: 1, margin: 8, borderColor: '#333', borderWidth: 1, padding: 8 },
  bookCover: {
    height: 120,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  bookCoverTitle: { color: '#FFFFFF' },
  bookInfo: { gap: 4 },
  bookTitle: { color: '#FFFFFF', fontWeight: 'bold' },
  authorName: { color: '#A0A0A0', fontSize: 12 },
  pagePresetBadge: {
    color: '#10B981',
    fontSize: 10,
    borderColor: '#10B981',
    borderWidth: 1,
    alignSelf: 'flex-start',
    paddingHorizontal: 4,
  },
  date: { color: '#555', fontSize: 10 },
  overflowMenu: { position: 'absolute', top: 8, right: 8, color: '#FFFFFF' },
});
