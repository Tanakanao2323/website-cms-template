export interface News {
  id: string;
  title: string;
  slug: string;
  body: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  isPublished: boolean;
  isPinned: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface NewsFormValue {
  title: string;
  slug: string;
  body: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  isPublished: boolean;
  isPinned: boolean;
  sortOrder: number;
}
