import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import NewsCard from '../components/NewsCard';
import { COLORS, SPACING } from '../theme/colors';
import { fetchNews, Article, NewsCategory } from '../services/newsApi';

const CATEGORIES: NewsCategory[] = [
  'politics',
  'sports',
  'entertainment',
  'business',
];

export default function SearchScreen() {
  const navigation = useNavigation<any>();

  const [query, setQuery] = useState('');
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNews = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const results = await Promise.allSettled(
        CATEGORIES.map(category => fetchNews(category))
      );

      const successful = results
        .filter(result => result.status === 'fulfilled')
        .map(result =>
          (result as PromiseFulfilledResult<any>).value.articles || []
        );

      const combined = successful.flat();

      const unique = Array.from(
        new Map(
          combined.map((article: Article) => [article.url, article])
        ).values()
      ) as Article[];

      unique.sort((a, b) =>
        new Date(b.publishedAt || 0).getTime() -
        new Date(a.publishedAt || 0).getTime()
      );

      if (unique.length === 0) {
        throw new Error('News is temporarily unavailable. Please try again.');
      }

      setArticles(unique);
    } catch (err: any) {
      setError(err.message || 'Unable to load news.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const filteredArticles = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    if (!searchTerm) return [];

    return articles.filter(article => {
      const searchableText = [
        article.title,
        article.description,
        article.source,
        article.category,
      ].join(' ').toLowerCase();

      return searchableText.includes(searchTerm);
    });
  }, [articles, query]);

  const openArticle = (article: Article) => {
    navigation.navigate('Article', { article });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      <View style={styles.header}>
        <Text style={styles.title}>Search</Text>
        <Text style={styles.subtitle}>
          Find stories from every category.
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.input}
          placeholder="Search news, topics or publishers..."
          placeholderTextColor={COLORS.muted}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />

        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} hitSlop={10}>
            <Text style={styles.clearButton}>×</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {loading ? (
          <View style={styles.messageContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.messageText}>
              Preparing news search...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>{error}</Text>
            <Pressable style={styles.retryButton} onPress={loadNews}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : query.trim().length === 0 ? (
          <View style={styles.messageContainer}>
            <Text style={styles.emptyIcon}>⌕</Text>
            <Text style={styles.emptyTitle}>Search KUDI NEWS</Text>
            <Text style={styles.messageText}>
              Search for a headline, topic, category or publisher.
            </Text>
            <Text style={styles.categoryHint}>
              POLITICS  ·  SPORTS  ·  ENTERTAINMENT  ·  BUSINESS
            </Text>
          </View>
        ) : filteredArticles.length === 0 ? (
          <View style={styles.messageContainer}>
            <Text style={styles.emptyIcon}>⌕</Text>
            <Text style={styles.emptyTitle}>No results found</Text>
            <Text style={styles.messageText}>
              Try another keyword or check your spelling.
            </Text>
          </View>
        ) : (
          <View style={styles.results}>
            <Text style={styles.resultCount}>
              {filteredArticles.length} SEARCH RESULTS
            </Text>

            {filteredArticles.map((article, index) => (
              <NewsCard
                key={article.id || article.url || String(index)}
                title={article.title}
                description={article.description}
                source={article.source}
                category={article.category}
                image={article.image || ''}
                article={article}
                onPress={() => openArticle(article)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    color: COLORS.primary,
    fontSize: 26,
    fontWeight: '900',
  },
  subtitle: {
    color: COLORS.secondary,
    fontSize: 13,
    marginTop: 5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
    paddingHorizontal: 15,
    height: 52,
    borderRadius: 13,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchIcon: {
    color: COLORS.secondary,
    fontSize: 27,
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 14,
    paddingVertical: 0,
  },
  clearButton: {
    color: COLORS.secondary,
    fontSize: 25,
    paddingLeft: 10,
  },
  scrollContent: {
    flexGrow: 1,
  },
  results: {
    padding: SPACING.md,
    paddingBottom: 30,
  },
  resultCount: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 15,
  },
  messageContainer: {
    flex: 1,
    minHeight: 300,
    padding: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    color: COLORS.primary,
    fontSize: 55,
    marginBottom: 12,
  },
  emptyTitle: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 8,
  },
  messageText: {
    color: COLORS.secondary,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 21,
  },
  categoryHint: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    textAlign: 'center',
    marginTop: 22,
  },
  retryButton: {
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 15,
  },
  retryText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
