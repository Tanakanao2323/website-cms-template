import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { News } from '../../core/news/news.model';
import { NewsRepository } from '../../core/news/news.repository';

@Component({
  selector: 'app-public-news-detail-page',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './news-detail.page.html',
  styleUrl: './news-detail.page.scss',
})
export class PublicNewsDetailPage {
  private readonly newsRepository = inject(NewsRepository);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly news = signal<News | null>(null);
  protected readonly loading = signal(true);
  protected readonly notFound = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const slug = params.get('slug');
      if (slug) {
        void this.load(slug);
      }
    });
  }

  private async load(slug: string): Promise<void> {
    this.loading.set(true);
    this.notFound.set(false);
    this.errorMessage.set(null);
    try {
      const news = await this.newsRepository.getPublishedBySlug(slug);
      if (!news) {
        this.notFound.set(true);
        return;
      }
      this.news.set(news);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      this.errorMessage.set(`お知らせの取得に失敗しました: ${detail}`);
    } finally {
      this.loading.set(false);
    }
  }
}
