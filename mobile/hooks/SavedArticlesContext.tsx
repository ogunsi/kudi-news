import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  ReactNode,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Article } from '../services/newsApi';

const STORAGE_KEY = '@kudi_news_saved_articles';

type SavedArticlesContextType = {
  savedArticles: Article[];
  isSaved: (article: Article) => boolean;
  toggleSaved: (article: Article) => Promise<void>;
  removeSaved: (url: string) => Promise<void>;
};

const SavedArticlesContext =
  createContext<SavedArticlesContextType | undefined>(undefined);

export function SavedArticlesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [savedArticles, setSavedArticles] = useState<Article[]>([]);
  const [loaded, setLoaded] = useState(false);

  const savedArticlesRef = useRef<Article[]>([]);

  useEffect(() => {
    const loadSavedArticles = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);

        if (stored) {
          const parsed = JSON.parse(stored);

          if (Array.isArray(parsed)) {
            savedArticlesRef.current = parsed;
            setSavedArticles(parsed);
          }
        }
      } catch (error) {
        console.warn('Unable to load saved articles:', error);
      } finally {
        setLoaded(true);
      }
    };

    loadSavedArticles();
  }, []);

  const isSaved = (article: Article) => {
    return savedArticles.some(item => item.url === article.url);
  };

  const toggleSaved = async (article: Article) => {
    if (!loaded) return;

    const current = savedArticlesRef.current;

    const exists = current.some(
      item => item.url === article.url
    );

    const next = exists
      ? current.filter(item => item.url !== article.url)
      : [article, ...current];

    savedArticlesRef.current = next;

    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(next)
      );

      setSavedArticles(next);
    } catch (error) {
      savedArticlesRef.current = current;
      console.warn('Unable to save articles:', error);
    }
  };

  const removeSaved = async (url: string) => {
    if (!loaded) return;

    const current = savedArticlesRef.current;

    const next = current.filter(
      article => article.url !== url
    );

    savedArticlesRef.current = next;

    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(next)
      );

      setSavedArticles(next);
    } catch (error) {
      savedArticlesRef.current = current;
      console.warn('Unable to remove saved article:', error);
    }
  };

  return (
    <SavedArticlesContext.Provider
      value={{
        savedArticles,
        isSaved,
        toggleSaved,
        removeSaved,
      }}
    >
      {children}
    </SavedArticlesContext.Provider>
  );
}

export function useSavedArticles() {
  const context = useContext(SavedArticlesContext);

  if (!context) {
    throw new Error(
      'useSavedArticles must be used inside SavedArticlesProvider'
    );
  }

  return context;
}
