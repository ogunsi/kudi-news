const API_URL = 'http://10.193.175.69:5000/api/news';

export type NewsCategory =
  | 'politics'
  | 'sports'
  | 'entertainment'
  | 'business';

export interface Article {
  id: string;
  title: string;
  description: string;
  image: string | null;
  source: string;
  url: string;
  publishedAt: string | null;
  category: string;
}

export interface NewsResponse {
  success: boolean;
  category: string;
  total: number;
  articles: Article[];
  provider: string;
  cached: boolean;
  stale?: boolean;
  refreshError?: string[];
}

export async function fetchNews(
  category: NewsCategory,
  refresh = false
): Promise<NewsResponse> {
  const refreshParam = refresh ? '&refresh=true' : '';

  const response = await fetch(
    `${API_URL}?category=${category}${refreshParam}`
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Unable to load news');
  }

  return data;
}
