import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Pressable,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import NewsCard from '../components/NewsCard';
import { useSavedArticles } from '../hooks/SavedArticlesContext';
import { COLORS, SPACING } from '../theme/colors';
import { Article } from '../services/newsApi';

export default function SavedScreen() {
  const navigation = useNavigation<any>();
  const { savedArticles } = useSavedArticles();

  const openArticle = (article: Article) => {
    navigation.navigate('Article', { article });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      <View style={styles.header}>
        <Text style={styles.title}>Saved Articles</Text>
        <Text style={styles.subtitle}>
          Your collection of stories.
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {savedArticles.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>☆</Text>
            <Text style={styles.emptyTitle}>
              No saved articles yet
            </Text>
            <Text style={styles.emptyText}>
              Save interesting stories from your news feed and they will appear here.
            </Text>

            <Pressable
              style={styles.exploreButton}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Feed' })}
            >
              <Text style={styles.exploreButtonText}>
                Explore News
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.newsList}>
            <Text style={styles.count}>
              {savedArticles.length} SAVED STORIES
            </Text>

            {savedArticles.map((article, index) => (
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
  scrollContent: {
    flexGrow: 1,
  },
  newsList: {
    padding: SPACING.md,
    paddingBottom: 30,
  },
  count: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 15,
  },
  emptyContainer: {
    flex: 1,
    minHeight: 400,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 35,
  },
  emptyIcon: {
    color: COLORS.primary,
    fontSize: 65,
    marginBottom: 15,
  },
  emptyTitle: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: '800',
  },
  emptyText: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 10,
  },
  exploreButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 25,
    marginTop: 25,
  },
  exploreButtonText: {
    color: '#080808',
    fontSize: 13,
    fontWeight: '800',
  },
});
