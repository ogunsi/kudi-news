import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  RefreshControl,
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

function SkeletonCard() {
  return (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonImage} />
      <View style={styles.skeletonContent}>
        <View style={styles.skeletonSource} />
        <View style={styles.skeletonTitle} />
        <View style={styles.skeletonTitleShort} />
        <View style={styles.skeletonDescription} />
      </View>
    </View>
  );
}

function LoadingSkeleton() {
  return (
    <View style={styles.newsList}>
      <Text style={styles.articleCount}>LATEST STORIES</Text>
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );
}

export default function HomeScreen() {
  const navigation = useNavigation<any>();

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadNews = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const results = await Promise.allSettled(
        CATEGORIES.map(category => fetchNews(category, refresh))
      );

      const successfulResults = results
        .filter(result => result.status === 'fulfilled')
        .map(result =>
          (result as PromiseFulfilledResult<any>).value.articles
        );

      const combined = successfulResults.flat();

      const unique = Array.from(
        new Map(
          combined.map((article: Article) => [
            article.url,
            article,
          ])
        ).values()
      ) as Article[];

      unique.sort((a, b) => {
        return (
          new Date(b.publishedAt || 0).getTime() -
          new Date(a.publishedAt || 0).getTime()
        );
      });

      if (unique.length === 0) {
        throw new Error('No news articles are currently available.');
      }

      setArticles(unique);
    } catch (err: any) {
      setError(err.message || 'Unable to load news.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const openArticle = (article: Article) => {
    navigation.navigate('Article', { article });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />

      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>KUDI NEWS</Text>
          <Text style={styles.headerSubtitle}>STAY INFORMED</Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            style={styles.headerButton}
            onPress={() => navigation.navigate('Search')}
          >
            <Text style={styles.headerButtonText}>⌕ SEARCH</Text>
          </Pressable>

          <Pressable
            style={styles.headerButton}
            onPress={() => navigation.navigate('Saved')}
          >
            <Text style={styles.headerButtonText}>☆ SAVED</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadNews(true)}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.intro}>
          <Text style={styles.heading}>Top Stories</Text>
          <Text style={styles.subtitle}>
            The latest stories, all in one place.
          </Text>
        </View>

        {loading ? (
          <LoadingSkeleton />
        ) : error && articles.length === 0 ? (
          <View style={styles.messageContainer}>
            <Text style={styles.errorText}>{error}</Text>

            <Pressable
              style={styles.retryButton}
              onPress={() => loadNews()}
            >
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.newsList}>
            <Text style={styles.articleCount}>
              {articles.length} STORIES
            </Text>

            {articles.map((article, index) => (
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 22,
    paddingHorizontal: 11,
    paddingVertical: 10,
    marginLeft: 7,
  },
  headerButtonText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  logo: {
    color: COLORS.primary,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -1,
  },
  headerSubtitle: {
    color: COLORS.secondary,
    fontSize: 9,
    letterSpacing: 3,
    marginTop: 3,
  },
  intro: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  heading: {
    color: COLORS.primary,
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.secondary,
    fontSize: 13,
    marginTop: 5,
  },
  newsList: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 30,
  },
  articleCount: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 12,
  },
  skeletonCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  skeletonImage: {
    width: '100%',
    height: 185,
    backgroundColor: '#222222',
  },
  skeletonContent: {
    padding: 14,
  },
  skeletonSource: {
    width: 75,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#303030',
    marginBottom: 14,
  },
  skeletonTitle: {
    width: '95%',
    height: 14,
    borderRadius: 5,
    backgroundColor: '#303030',
    marginBottom: 9,
  },
  skeletonTitleShort: {
    width: '65%',
    height: 14,
    borderRadius: 5,
    backgroundColor: '#303030',
    marginBottom: 14,
  },
  skeletonDescription: {
    width: '80%',
    height: 9,
    borderRadius: 5,
    backgroundColor: '#252525',
    marginBottom: 5,
  },
  messageContainer: {
    padding: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: COLORS.primary,
    textAlign: 'center',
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
