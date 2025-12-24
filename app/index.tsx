import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Platform,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

// Mock data for notes (will be replaced with Supabase data later)
const MOCK_NOTES = [
  {
    id: '1',
    title: 'Meeting Notes - Q4 Planning',
    content: 'Discussed quarterly goals, budget allocation, and team restructuring. Key action items include hiring two new developers and launching the mobile app by December.',
    tags: ['Work'],
    created_at: '2024-12-20T10:30:00Z',
    updated_at: '2024-12-20T10:30:00Z',
  },
  {
    id: '2',
    title: 'Grocery List',
    content: 'Eggs, milk, bread, chicken breast, vegetables, pasta, olive oil, coffee beans',
    tags: ['Personal'],
    created_at: '2024-12-19T15:45:00Z',
    updated_at: '2024-12-19T15:45:00Z',
  },
  {
    id: '3',
    title: 'App Feature Ideas',
    content: 'Voice notes integration, dark mode customization, collaborative notes sharing, markdown support, image attachments, reminder notifications',
    tags: ['Ideas'],
    created_at: '2024-12-18T09:15:00Z',
    updated_at: '2024-12-18T09:15:00Z',
  },
  {
    id: '4',
    title: 'Learning Path - React Native',
    content: 'Topics to cover: Expo Router, navigation patterns, state management with Context API, integration with Supabase, performance optimization, testing strategies',
    tags: ['Learning'],
    created_at: '2024-12-17T14:20:00Z',
    updated_at: '2024-12-17T14:20:00Z',
  },
];

// Tag colors for different categories
const TAG_COLORS: { [key: string]: { light: string; dark: string } } = {
  Work: { light: '#3b82f6', dark: '#60a5fa' },
  Personal: { light: '#10b981', dark: '#34d399' },
  Ideas: { light: '#f59e0b', dark: '#fbbf24' },
  Tasks: { light: '#ef4444', dark: '#f87171' },
  Learning: { light: '#8b5cf6', dark: '#a78bfa' },
};

interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [notes] = useState<Note[]>(MOCK_NOTES);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const truncateContent = (content: string, maxLength: number = 50) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength).trim() + '...';
  };

  const renderNoteCard = ({ item }: { item: Note }) => (
    <TouchableOpacity
      style={[
        styles.noteCard,
        {
          backgroundColor: colorScheme === 'dark' ? '#1f2937' : '#ffffff',
          borderColor: colorScheme === 'dark' ? '#374151' : '#e5e7eb',
        },
      ]}
      activeOpacity={0.7}
      onPress={() => router.push(`/note-editor?id=${item.id}`)}
    >
      <View style={styles.noteHeader}>
        <Text
          style={[
            styles.noteTitle,
            { color: colorScheme === 'dark' ? '#f9fafb' : '#111827' },
          ]}
          numberOfLines={1}
        >
          {item.title}
        </Text>
        <Text
          style={[
            styles.noteDate,
            { color: colorScheme === 'dark' ? '#9ca3af' : '#6b7280' },
          ]}
        >
          {formatDate(item.updated_at)}
        </Text>
      </View>
      
      <Text
        style={[
          styles.notePreview,
          { color: colorScheme === 'dark' ? '#d1d5db' : '#4b5563' },
        ]}
        numberOfLines={2}
      >
        {truncateContent(item.content, 80)}
      </Text>
      
      {item.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {item.tags.map((tag, index) => (
            <View
              key={index}
              style={[
                styles.tag,
                {
                  backgroundColor:
                    TAG_COLORS[tag]?.[colorScheme || 'light'] + '20' || '#e5e7eb',
                },
              ]}
            >
              <Text
                style={[
                  styles.tagText,
                  {
                    color:
                      TAG_COLORS[tag]?.[colorScheme || 'light'] || '#6b7280',
                  },
                ]}
              >
                {tag}
              </Text>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <IconSymbol
        size={64}
        name="doc.text"
        color={colorScheme === 'dark' ? '#4b5563' : '#9ca3af'}
      />
      <ThemedText style={styles.emptyTitle}>No notes yet</ThemedText>
      <ThemedText style={styles.emptyDescription}>
        Tap the + button to create your first note
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <StatusBar
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
      />
      
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colorScheme === 'dark' ? '#111827' : '#ffffff',
            borderBottomColor: colorScheme === 'dark' ? '#374151' : '#e5e7eb',
          },
        ]}
      >
        <ThemedText type="title" style={styles.headerTitle}>
          My Notes
        </ThemedText>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton}>
            <IconSymbol
              size={24}
              name="magnifyingglass"
              color={Colors[colorScheme ?? 'light'].icon}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.addButton,
              { backgroundColor: Colors[colorScheme ?? 'light'].tint },
            ]}
            onPress={() => router.push('/note-editor')}
            activeOpacity={0.8}
          >
            <IconSymbol size={24} name="plus" color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Notes List */}
      <FlatList
        data={notes}
        renderItem={renderNoteCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          notes.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerButton: {
    padding: 8,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listContent: {
    padding: 16,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noteCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  noteDate: {
    fontSize: 12,
    fontWeight: '500',
  },
  notePreview: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.6,
  },
});

