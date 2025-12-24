import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  Alert,
  StatusBar,
  Animated,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  useSpeechRecognitionEvent,
  ExpoSpeechRecognitionModule,
} from 'expo-speech-recognition';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

// Mock data for notes (same as in index.tsx - will be replaced with Supabase)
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

export default function NoteEditorScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colorScheme = useColorScheme();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [recordingMode, setRecordingMode] = useState<'title' | 'content'>('content');
  const pulseAnim = useState(new Animated.Value(1))[0];

  // Load existing note if editing
  useEffect(() => {
    if (params.id && typeof params.id === 'string') {
      const existingNote = MOCK_NOTES.find(note => note.id === params.id);
      if (existingNote) {
        setTitle(existingNote.title);
        setContent(existingNote.content);
        setIsEditing(true);
      }
    }
  }, [params.id]);

  // Pulse animation for recording indicator
  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isRecording]);

  // Handle speech recognition results
  useSpeechRecognitionEvent('result', (event) => {
    const transcribedText = event.results[0]?.transcript || '';
    if (transcribedText) {
      if (recordingMode === 'title') {
        setTitle((prev) => prev + (prev ? ' ' : '') + transcribedText);
      } else {
        setContent((prev) => prev + (prev ? ' ' : '') + transcribedText);
      }
    }
  });

  useSpeechRecognitionEvent('start', () => {
    setRecognizing(true);
  });

  useSpeechRecognitionEvent('end', () => {
    setRecognizing(false);
    setIsRecording(false);
  });

  useSpeechRecognitionEvent('error', (event) => {
    console.error('Speech recognition error:', event.error);
    setIsRecording(false);
    setRecognizing(false);
    Alert.alert('Error', 'Failed to recognize speech. Please try again.');
  });

  const startRecording = async (mode: 'title' | 'content') => {
    try {
      // Request permissions
      const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!result.granted) {
        Alert.alert(
          'Permission Required',
          'Microphone permission is required for voice input.'
        );
        return;
      }

      setRecordingMode(mode);
      setIsRecording(true);

      // Start speech recognition
      await ExpoSpeechRecognitionModule.start({
        lang: 'en-US',
        interimResults: true,
        maxAlternatives: 1,
        continuous: false,
        requiresOnDeviceRecognition: false,
        addsPunctuation: true,
        contextualStrings: ['note', 'reminder', 'todo'],
      });
    } catch (error) {
      console.error('Failed to start recording:', error);
      setIsRecording(false);
      Alert.alert('Error', 'Failed to start voice recording. Please try again.');
    }
  };

  const stopRecording = async () => {
    try {
      await ExpoSpeechRecognitionModule.stop();
      setIsRecording(false);
      setRecognizing(false);
    } catch (error) {
      console.error('Failed to stop recording:', error);
      setIsRecording(false);
      setRecognizing(false);
    }
  };

  const handleSave = () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert('Empty Note', 'Please add a title or content before saving.');
      return;
    }

    if (title.length > 120) {
      Alert.alert('Title Too Long', 'Title must be 120 characters or less.');
      return;
    }

    // TODO: Save to Supabase
    const action = isEditing ? 'updated' : 'created';
    console.log(`${action} note:`, { 
      id: params.id || 'new',
      title, 
      content 
    });
    
    Alert.alert('Success', `Note ${action} successfully!`, [
      {
        text: 'OK',
        onPress: () => router.back(),
      },
    ]);
  };

  const handleCancel = () => {
    if (title.trim() || content.trim()) {
      Alert.alert(
        'Discard Changes?',
        'You have unsaved changes. Are you sure you want to go back?',
        [
          { text: "Don't Leave", style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  };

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
        <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
          <IconSymbol
            size={24}
            name="chevron.left"
            color={Colors[colorScheme ?? 'light'].tint}
          />
          <ThemedText
            style={[styles.headerButtonText, { color: Colors[colorScheme ?? 'light'].tint }]}
          >
            Cancel
          </ThemedText>
        </TouchableOpacity>

        <ThemedText style={styles.headerTitle}>
          {isEditing ? 'Edit Note' : 'New Note'}
        </ThemedText>

        <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
          <ThemedText
            style={[styles.saveButtonText, { color: Colors[colorScheme ?? 'light'].tint }]}
          >
            Save
          </ThemedText>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Recording Indicator */}
          {isRecording && (
            <View
              style={[
                styles.recordingIndicator,
                {
                  backgroundColor: colorScheme === 'dark' ? '#1f2937' : '#ffffff',
                  borderColor: '#ef4444',
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.recordingDot,
                  {
                    transform: [{ scale: pulseAnim }],
                  },
                ]}
              />
              <ThemedText style={styles.recordingText}>
                🎤 Recording {recordingMode === 'title' ? 'title' : 'content'}...
              </ThemedText>
              <TouchableOpacity onPress={stopRecording} style={styles.stopButton}>
                <ThemedText style={styles.stopButtonText}>Stop</ThemedText>
              </TouchableOpacity>
            </View>
          )}

          {/* Title Input with Voice Button */}
          <View style={styles.inputContainer}>
            <TextInput
              style={[
                styles.titleInput,
                {
                  color: colorScheme === 'dark' ? '#f9fafb' : '#111827',
                  backgroundColor: colorScheme === 'dark' ? '#1f2937' : '#f9fafb',
                },
              ]}
              placeholder="Note Title"
              placeholderTextColor={colorScheme === 'dark' ? '#6b7280' : '#9ca3af'}
              value={title}
              onChangeText={setTitle}
              maxLength={120}
              multiline={false}
              editable={!isRecording}
            />
            <TouchableOpacity
              style={[
                styles.voiceButton,
                {
                  backgroundColor: colorScheme === 'dark' ? '#374151' : '#e5e7eb',
                },
                isRecording && recordingMode === 'title' && styles.voiceButtonActive,
              ]}
              onPress={() =>
                isRecording && recordingMode === 'title'
                  ? stopRecording()
                  : startRecording('title')
              }
              disabled={isRecording && recordingMode !== 'title'}
            >
              <IconSymbol
                size={20}
                name={isRecording && recordingMode === 'title' ? 'stop.circle' : 'mic'}
                color={
                  isRecording && recordingMode === 'title'
                    ? '#ef4444'
                    : Colors[colorScheme ?? 'light'].icon
                }
              />
            </TouchableOpacity>
          </View>

          {/* Character Count */}
          <ThemedText style={styles.characterCount}>
            {title.length}/120
          </ThemedText>

          {/* Content Input with Voice Button */}
          <View style={styles.inputContainer}>
            <TextInput
              style={[
                styles.contentInput,
                {
                  color: colorScheme === 'dark' ? '#f9fafb' : '#111827',
                  backgroundColor: colorScheme === 'dark' ? '#1f2937' : '#f9fafb',
                },
              ]}
              placeholder="Start writing or speak your note..."
              placeholderTextColor={colorScheme === 'dark' ? '#6b7280' : '#9ca3af'}
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
              editable={!isRecording}
            />
            <TouchableOpacity
              style={[
                styles.voiceButton,
                styles.voiceButtonContent,
                {
                  backgroundColor: colorScheme === 'dark' ? '#374151' : '#e5e7eb',
                },
                isRecording && recordingMode === 'content' && styles.voiceButtonActive,
              ]}
              onPress={() =>
                isRecording && recordingMode === 'content'
                  ? stopRecording()
                  : startRecording('content')
              }
              disabled={isRecording && recordingMode !== 'content'}
            >
              <IconSymbol
                size={24}
                name={isRecording && recordingMode === 'content' ? 'stop.circle' : 'mic.fill'}
                color={
                  isRecording && recordingMode === 'content'
                    ? '#ef4444'
                    : Colors[colorScheme ?? 'light'].icon
                }
              />
            </TouchableOpacity>
          </View>

          {/* AI Actions Placeholder */}
          <View style={styles.aiActions}>
            <TouchableOpacity
              style={[
                styles.aiButton,
                {
                  backgroundColor: colorScheme === 'dark' ? '#1f2937' : '#ffffff',
                  borderColor: colorScheme === 'dark' ? '#374151' : '#e5e7eb',
                },
              ]}
              disabled
            >
              <IconSymbol
                size={20}
                name="sparkles"
                color={colorScheme === 'dark' ? '#6b7280' : '#9ca3af'}
              />
              <ThemedText style={styles.aiButtonText}>AI Summarize</ThemedText>
              <View style={styles.comingSoonBadge}>
                <ThemedText style={styles.comingSoonText}>Soon</ThemedText>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.aiButton,
                {
                  backgroundColor: colorScheme === 'dark' ? '#1f2937' : '#ffffff',
                  borderColor: colorScheme === 'dark' ? '#374151' : '#e5e7eb',
                },
              ]}
              disabled
            >
              <IconSymbol
                size={20}
                name="tag"
                color={colorScheme === 'dark' ? '#6b7280' : '#9ca3af'}
              />
              <ThemedText style={styles.aiButtonText}>Auto Categorize</ThemedText>
              <View style={styles.comingSoonBadge}>
                <ThemedText style={styles.comingSoonText}>Soon</ThemedText>
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minWidth: 80,
  },
  headerButtonText: {
    fontSize: 16,
    fontWeight: '400',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  saveButton: {
    minWidth: 80,
    alignItems: 'flex-end',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  inputContainer: {
    position: 'relative',
  },
  titleInput: {
    fontSize: 24,
    fontWeight: '600',
    padding: 16,
    paddingRight: 56,
    borderRadius: 12,
    marginBottom: 4,
  },
  characterCount: {
    fontSize: 12,
    textAlign: 'right',
    marginBottom: 16,
    opacity: 0.5,
  },
  contentInput: {
    fontSize: 16,
    lineHeight: 24,
    padding: 16,
    paddingRight: 56,
    borderRadius: 12,
    minHeight: 300,
    marginBottom: 24,
  },
  voiceButton: {
    position: 'absolute',
    right: 8,
    top: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  voiceButtonContent: {
    top: 16,
  },
  voiceButtonActive: {
    backgroundColor: '#fef2f2',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
  },
  recordingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ef4444',
    marginRight: 12,
  },
  recordingText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  stopButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  stopButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  aiActions: {
    gap: 12,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  aiButtonText: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  comingSoonBadge: {
    backgroundColor: '#f59e0b20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  comingSoonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f59e0b',
  },
});

