import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
} from 'react-native';

import { WebView } from 'react-native-webview';
import { COLORS, SPACING } from '../theme/colors';
import { useSavedArticles } from '../hooks/SavedArticlesContext';

export default function ArticleScreen({ route, navigation }: any) {
  const article = route.params?.article;
  const { isSaved, toggleSaved } = useSavedArticles();

  if (!article?.url) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Article link is unavailable.</Text>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
      </View>
    );
  }

  const saved = isSaved(article);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>

        <Text style={styles.logo}>KUDI NEWS</Text>

        <Pressable
          style={[styles.saveButton, saved && styles.savedButton]}
          onPress={() => toggleSaved(article)}
        >
          <Text style={[styles.saveText, saved && styles.savedText]}>
            {saved ? '✓ SAVED' : '+ SAVE'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.articleInfo}>
        <Text style={styles.source}>
          {article.source || 'NEWS'}
        </Text>

        <Text style={styles.headline}>
          {article.title}
        </Text>

        <Text style={styles.url} numberOfLines={2}>
          {article.url}
        </Text>
      </View>

      <WebView
        source={{ uri: article.url }}
        style={styles.webview}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <Text style={styles.loadingText}>
              Loading article...
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    minHeight: 60,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  back: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  logo: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: '900',
  },
  saveButton: {
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  savedButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  saveText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  savedText: {
    color: COLORS.background,
  },
  articleInfo: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  source: {
    color: COLORS.accent,
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 6,
  },
  headline: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 23,
  },
  url: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 8,
  },
  webview: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loading: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.secondary,
  },
  error: {
    color: COLORS.primary,
    padding: SPACING.md,
  },
});
