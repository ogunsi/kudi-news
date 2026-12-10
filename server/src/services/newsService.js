import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 900 });

const CATEGORIES = {
  politics: {
    newsDataCategory: 'politics',
    search: 'Nigeria politics government election'
  },
  sports: {
    newsDataCategory: 'sports',
    search: 'Nigeria sports football Super Eagles'
  },
  entertainment: {
    newsDataCategory: 'entertainment',
    search: 'Nigeria entertainment music Nollywood'
  },
  business: {
    newsDataCategory: 'business',
    search: 'Nigeria business economy finance'
  }
};

function isValidHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidImageUrl(value) {
  return isValidHttpUrl(value);
}

function normalizeNewsData(article, category) {
  return {
    id: article.article_id || article.link,
    title: article.title || '',
    description: article.description || article.content || '',
    image: article.image_url || null,
    source: article.source_name || 'NewsData',
    url: article.link || '',
    publishedAt: article.pubDate || null,
    category
  };
}

function normalizeGNews(article, category) {
  return {
    id: article.url,
    title: article.title || '',
    description: article.description || article.content || '',
    image: article.image || null,
    source: article.source?.name || 'GNews',
    url: article.url || '',
    publishedAt: article.publishedAt || null,
    category
  };
}

function normalizeNewsAPI(article, category) {
  return {
    id: article.url,
    title: article.title || '',
    description: article.description || article.content || '',
    image: article.urlToImage || null,
    source: article.source?.name || 'NewsAPI',
    url: article.url || '',
    publishedAt: article.publishedAt || null,
    category
  };
}

async function getNewsData(category) {
  const key = process.env.NEWSDATA_API_KEY;
  if (!key) throw new Error('NewsData API key is missing');

  const response = await axios.get(
    'https://newsdata.io/api/1/latest',
    {
      params: {
        apikey: key,
        country: 'ng',
        language: 'en',
        category: CATEGORIES[category].newsDataCategory
      },
      timeout: 15000
    }
  );

  return (response.data.results || [])
    .map(article => normalizeNewsData(article, category));
}

async function getGNews(category) {
  const key = process.env.GNEWS_API_KEY;
  if (!key) throw new Error('GNews API key is missing');

  const response = await axios.get(
    'https://gnews.io/api/v4/search',
    {
      params: {
        q: CATEGORIES[category].search,
        lang: 'en',
        max: 10,
        sortby: 'publishedAt',
        apikey: key
      },
      timeout: 15000
    }
  );

  return (response.data.articles || [])
    .map(article => normalizeGNews(article, category));
}

async function getNewsAPI(category) {
  const key = process.env.NEWSAPI_KEY;
  if (!key) throw new Error('NewsAPI key is missing');

  const response = await axios.get(
    'https://newsapi.org/v2/everything',
    {
      params: {
        q: CATEGORIES[category].search,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 20,
        apiKey: key
      },
      timeout: 15000
    }
  );

  return (response.data.articles || [])
    .map(article => normalizeNewsAPI(article, category));
}

const PROVIDERS = {
  politics: [getNewsData, getGNews],
  sports: [getNewsData, getGNews],
  entertainment: [getGNews, getNewsData],
  business: [getNewsAPI, getNewsData, getGNews]
};

function cleanArticles(articles) {
  const uniqueArticles = [];
  const seenTitles = new Set();
  const seenUrls = new Set();

  for (const article of articles) {
    const title = article.title?.trim();
    const url = article.url?.trim();
    const image = article.image?.trim();

    if (!title || !url || !image) continue;
    if (!isValidHttpUrl(url)) continue;
    if (!isValidImageUrl(image)) continue;

    if (
      title.toLowerCase() === '[removed]' ||
      title.toLowerCase() === 'untitled article'
    ) {
      continue;
    }

    const titleKey = title.toLowerCase();
    const urlKey = url.toLowerCase();

    if (seenTitles.has(titleKey) || seenUrls.has(urlKey)) {
      continue;
    }

    seenTitles.add(titleKey);
    seenUrls.add(urlKey);

    uniqueArticles.push({
      ...article,
      title,
      url,
      image
    });
  }

  uniqueArticles.sort((a, b) => {
    const dateA = Date.parse(a.publishedAt || '') || 0;
    const dateB = Date.parse(b.publishedAt || '') || 0;
    return dateB - dateA;
  });

  return uniqueArticles;
}

export async function fetchNews(category, forceRefresh = false) {
  if (!CATEGORIES[category]) {
    throw new Error(
      'Invalid category. Choose politics, sports, entertainment or business.'
    );
  }

  const cached = cache.get(category);

  if (cached && !forceRefresh) {
    return { ...cached, cached: true };
  }

  const errors = [];

  for (const provider of PROVIDERS[category]) {
    try {
      const articles = await provider(category);
      const filteredArticles = cleanArticles(articles);

      if (filteredArticles.length > 0) {
        const result = {
          success: true,
          category,
          total: filteredArticles.length,
          articles: filteredArticles,
          provider: provider.name
        };

        cache.set(category, result);

        return {
          ...result,
          cached: false
        };
      }

      errors.push(
        `${provider.name}: no articles with valid images and links`
      );
    } catch (error) {
      errors.push(
        `${provider.name}: ${
          error.response?.data?.message || error.message
        }`
      );
    }
  }

  // If a refresh fails, preserve the previous cached articles.
  if (cached) {
    return {
      ...cached,
      cached: true,
      stale: true,
      refreshError: errors
    };
  }

  const error = new Error(
    'No suitable news articles were found. Check your API keys and provider limits.'
  );

  error.details = errors;
  throw error;
}
