Requirements Md file

Al-Powered Notes App - Requirements

Document

1. Project Overview

Objective: Build a mobile notes app with Al capabilities using:

• Expo React Native (Frontend)

• Supabase (Backend & Auth) Deepseek Al (Note Processing)


Key Differentiators:

• Al-powered note summarization

• Automatic content categorization

• Cloud sync with offline access

2. Functional Requirements


2.1 Authentication (Supabase)

• User Signup: Email/password validation with Supabase Auth

• User Login: Session management with JWT tokens

• Logout: Clear session and navigation to auth screen

• Error Handling: Display auth errors (invalid email, weak password, etc.)


2.2 Note Management

• Create Note:

o Title (120 char limit)

o Content (unlimited text)

o Auto-save on submit


• Read Notes:

o List view with cards (title + 50char preview)

o Descending chronological order


• Update Note:

o Edit existing notes

o Update Supabase database


• Delete Note:

o Swipe-to-delete with confirmation

o Hard delete from database


2.3 Al Features (Deepseek)

• Summarization:

o Trigger via button in editör

o Process full note text through Deepseek API

o Return bullet-point summary

• Categorization:

o Auto-tag notes on save

o 5 predefined categories (Work, Personal, Ideas, Tasks, Learning)

o Display tags as colored chips

• Loading States: Show spinner during Al processing

• Error Handling: Retry mechanism for failed API calls

3. Technical Specifications

3.1 Supabase Setup

• Use Supabase Auth for user authentication.

• Store notes in a Supabase table with fields:

o id (unique identifier)

o user_id (linked to authenticated user)

o title (note title)

o content (note content)

o tags (Al-generated categories)

o created_at and updated_at timestamps


3.2 API Integration

• Deepseek Summarization:

o Endpoint: POST https://api.deepseek.ai/v1/summarize


o Input: Note text

o Output: Bullet-point summary

• Deepseek Categorization

o Endpoint: POST https://api.deepseek.ai/v1/categorize


o Input: Note text

o Output: Predefined category tags

3.3 Component Architecture

• AuthStack: Login and Signup screens

• MainStack:

o NotesListScreen: Displays all notes

o Note EditorScreen: Create/edit notes with Al actions.

o AlProcessingModal: Shows loading/result of Al tasks


4. Non-Functional Requirements

• Performance: Notes load in <1s (cached locally)

• Security:

o API keys stored securely

o Row-level security enabled in Supabase

• Accessibility: Follow basic accessibility guidelines

• Error Handling: Global error boundary for crashes

• Testing: Basic unit tests for core functionality


5. Development Milestones

a Phase 1: Supabase Setup & Auth Flow (2 days)

b Phase 2: Core Note CRUD Operations (3 days)

c Phase 3: Al Integration (2 days)

d Phase 4: Polish & Testing (1 day)


6. Risk Management

• Risk: Deepseek API rate limits

Mitigation: Implement request throttling

• Risk: Supabase misconfiguration

Mitigation: Test with different user roles

• Risk: Long Al response times

Mitigation: Add loading states & timeout handling


7. Appendix

• Supabase Docs: https://supabase.com/docs


• Deepseek API Reference: https://deepseek.ai/docs


• Expo Router Documentation: https://expo.github.io/router


