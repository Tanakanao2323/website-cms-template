import { Injectable, inject } from '@angular/core';

import { SupabaseClientService } from '../supabase/client/supabase-client.service';
import { News, NewsFormValue } from './news.model';

interface NewsRow {
  id: string;
  title: string;
  slug: string;
  body: string;
  thumbnail_url: string | null;
  published_at: string | null;
  is_published: boolean;
  is_pinned: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

const TABLE = 'news';

function mapRowToNews(row: NewsRow): News {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    body: row.body,
    thumbnailUrl: row.thumbnail_url,
    publishedAt: row.published_at,
    isPublished: row.is_published,
    isPinned: row.is_pinned,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapFormValueToRow(value: NewsFormValue): Partial<NewsRow> {
  return {
    title: value.title,
    slug: value.slug,
    body: value.body,
    thumbnail_url: value.thumbnailUrl,
    published_at: value.publishedAt,
    is_published: value.isPublished,
    is_pinned: value.isPinned,
    sort_order: value.sortOrder,
  };
}

/**
 * All Supabase access for the news feature goes through this repository —
 * components/pages must never call SupabaseClientService.client directly.
 */
@Injectable({ providedIn: 'root' })
export class NewsRepository {
  private readonly supabase = inject(SupabaseClientService);

  /** Admin: every row regardless of publish state, pinned first. */
  async listAllForAdmin(): Promise<News[]> {
    const { data, error } = await this.supabase.client
      .from(TABLE)
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return (data ?? []).map(mapRowToNews);
  }

  /** Admin: fetch a single row (including unpublished) for editing. */
  async getByIdForAdmin(id: string): Promise<News | null> {
    const { data, error } = await this.supabase.client.from(TABLE).select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data ? mapRowToNews(data) : null;
  }

  /**
   * Public: published rows only, pinned first then newest publishedAt first.
   * Used both for the full list page and (via listTopPicks) the TOP widget.
   */
  async listPublished(): Promise<News[]> {
    const { data, error } = await this.supabase.client
      .from(TABLE)
      .select('*')
      .eq('is_published', true)
      .order('is_pinned', { ascending: false })
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return (data ?? []).map(mapRowToNews);
  }

  /**
   * Public: TOP widget. Pinned items first; if fewer than `limit` are pinned,
   * the remaining slots are filled with the newest published items by
   * publishedAt — a single ordered+limited query satisfies both rules at once.
   */
  async listTopPicks(limit = 3): Promise<News[]> {
    const { data, error } = await this.supabase.client
      .from(TABLE)
      .select('*')
      .eq('is_published', true)
      .order('is_pinned', { ascending: false })
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('sort_order', { ascending: true })
      .limit(limit);
    if (error) throw error;
    return (data ?? []).map(mapRowToNews);
  }

  /**
   * Public: single article by slug. Filters on is_published at the query
   * level so an unpublished article's direct URL resolves to "not found".
   */
  async getPublishedBySlug(slug: string): Promise<News | null> {
    const { data, error } = await this.supabase.client
      .from(TABLE)
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRowToNews(data) : null;
  }

  async create(value: NewsFormValue): Promise<News> {
    const { data, error } = await this.supabase.client
      .from(TABLE)
      .insert(mapFormValueToRow(value))
      .select('*')
      .single();
    if (error) throw error;
    return mapRowToNews(data);
  }

  async update(id: string, value: NewsFormValue): Promise<News> {
    const { data, error } = await this.supabase.client
      .from(TABLE)
      .update(mapFormValueToRow(value))
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return mapRowToNews(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await this.supabase.client.from(TABLE).delete().eq('id', id);
    if (error) throw error;
  }

  async setPublished(id: string, isPublished: boolean): Promise<void> {
    const { error } = await this.supabase.client.from(TABLE).update({ is_published: isPublished }).eq('id', id);
    if (error) throw error;
  }

  async setPinned(id: string, isPinned: boolean): Promise<void> {
    const { error } = await this.supabase.client.from(TABLE).update({ is_pinned: isPinned }).eq('id', id);
    if (error) throw error;
  }
}
