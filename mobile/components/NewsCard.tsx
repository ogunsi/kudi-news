import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
} from 'react-native';

import { COLORS, SPACING, RADIUS } from '../theme/colors';
import { Article } from '../services/newsApi';
import { useSavedArticles } from '../hooks/SavedArticlesContext';

type Props = {
  title: string;
  description: string;
  source: string;
  category: string;
  image: string;
  article?: Article;
  onPress?: () => void;
};

export default function NewsCard({
  title,
  description,
  source,
  category,
  image,
  article,
  onPress,
}: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const { isSaved, toggleSaved } = useSavedArticles();

  useEffect(() => {
    setImageFailed(false);
  }, [image]);

  const saved = article ? isSaved(article) : false;

  const hasImage =
    typeof image === 'string' &&
    image.trim().length > 0 &&
    !imageFailed;

  return (
    <View style={styles.card}>
      <Pressable onPress={onPress}>
        {hasImage ? (
          <Image
            source={{ uri: image }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <View style={styles.imageFallback}>
            <Text style={styles.fallbackLogo}>KUDI NEWS</Text>
            <Text style={styles.fallbackCategory}>
              {category.toUpperCase()}
            </Text>
          </View>
        )}

        <View style={styles.content}>
          <Text style={styles.category}>
            {category.toUpperCase()}
          </Text>

          <Text style={styles.title}>{title}</Text>

          <Text style={styles.description} numberOfLines={2}>
            {description}
          </Text>

          <Text style={styles.source}>{source}</Text>
        </View>
      </Pressable>

      {article && (
        <Pressable
          style={[
            styles.saveButton,
            saved && styles.savedButton,
          ]}
          onPress={() => toggleSaved(article)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remove saved article' : 'Save article'}
        >
          <Text
            style={[
              styles.saveButtonText,
              saved && styles.savedButtonText,
            ]}
          >
            {saved ? '✓ SAVED' : '+ SAVE'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.medium,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  image: {
    width: '100%',
    height: 190,
    backgroundColor: COLORS.surfaceLight,
  },
  imageFallback: {
    width: '100%',
    height: 190,
    backgroundColor: '#171717',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackLogo: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
  },
  fallbackCategory: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 10,
  },
  content: {
    padding: SPACING.md,
  },
  category: {
    color: COLORS.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: SPACING.sm,
  },
  title: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 25,
  },
  description: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: SPACING.sm,
  },
  source: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: SPACING.md,
  },
  saveButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.85)',
    borderWidth: 1,
    borderColor: '#555555',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  savedButton: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  savedButtonText: {
    color: '#080808',
  },
});
