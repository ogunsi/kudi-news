import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Pressable,
  RefreshControl,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import NewsCard from '../components/NewsCard';
import { COLORS, SPACING } from '../theme/colors';
import { fetchNews, Article, NewsCategory } from '../services/newsApi';

const CATEGORIES: { label: string; value: NewsCategory }[] = [
  { label: 'Politics', value: 'politics' },
  { label: 'Sports', value: 'sports' },
  { label: 'Entertainment', value: 'entertainment' },
  { label: 'Business', value: 'business' },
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

export default function CategoryScreen() {
  const navigation = useNavigation<any>();

  const [selected, setSelected] = useState<NewsCategory>('politics');
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadCategoryNews = useCallback(async (
    category: NewsCategory,
    refresh = false
  ) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const result = await fetchNews(category, refresh);
      setArticles(result.articles || []);
    } catch (err: any) {
      if (!refresh) setArticles([]);
      setError(err.message || 'Unable to load news.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCategoryNews(selected);
  }, [selected, loadCategoryNews]);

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
        <View style={styles.headerInfo}>
          <Text style={styles.title}>Explore News</Text>
          <Text style={styles.subtitle}>
            Choose a category and stay updated.
          </Text>
        </View>

        <Pressable
          style={styles.headerButton}
          onPress={() => navigation.navigate('Saved')}
        >
          <Text style={styles.headerButtonText}>☆ SAVED</Text>
        </Pressable>
      </View>

      <View style={styles.categoryContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {CATEGORIES.map(category => {
            const active = selected === category.value;

            return (
              <Pressable
                key={category.value}
                onPress={() => setSelected(category.value)}
                style={[
                  styles.categoryButton,
                  active && styles.activeCategory,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    active && styles.activeCategoryText,
                  ]}
                >
                  {category.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadCategoryNews(selected, true)}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.newsList}>
          <Text style={styles.sectionTitle}>
            {CATEGORIES.find(item => item.value === selected)?.label}
          </Text>

          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : error && articles.length === 0 ? (
            <View style={styles.messageContainer}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable
                style={styles.retryButton}
                onPress={() => loadCategoryNews(selected)}
              >
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          ) : articles.length === 0 ? (
            <View style={styles.messageContainer}>
              <Text style={styles.messageText}>
                No articles available in this category right now.
              </Text>
            </View>
          ) : (
            articles.map((article, index) => (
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
            ))
          )}
        </View>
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
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerInfo: {
    flex: 1,
  },
  headerButton: {
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 22,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginLeft: 8,
  },
  headerButtonText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  title: {
    color: COLORS.primary,
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.secondary,
    fontSize: 13,
    marginTop: 5,
  },
  categoryContainer: {
    borderBottomWidth: 1,
    borderTopWidth: 1,
    borderColor: COLORS.border,
  },
  categoryScroll: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 13,
    gap: 9,
  },
  categoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeCategory: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '700',
  },
  activeCategoryText: {
    color: '#080808',
  },
  newsList: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: 30,
  },
  sectionTitle: {
    color: COLORS.primary,
    fontSize: 21,
    fontWeight: '800',
    marginBottom: SPACING.md,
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
  messageText: {
    color: COLORS.secondary,
    marginTop: 15,
    textAlign: 'center',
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


