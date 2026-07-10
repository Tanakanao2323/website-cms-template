import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { News } from '../../core/news/news.model';
import { NewsRepository } from '../../core/news/news.repository';

@Component({
  selector: 'app-news-list-page',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './news-list.page.html',
  styleUrl: './news-list.page.scss',
})
export class NewsListPage implements OnInit {
  private readonly newsRepository = inject(NewsRepository);

  protected readonly newsList = signal<News[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly pendingId = signal<string | null>(null);

  ngOnInit(): void {
    void this.reload();
  }

  private async reload(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);
    try {
      this.newsList.set(await this.newsRepository.listAllForAdmin());
    } catch (error) {
      this.errorMessage.set(this.describeError(error));
    } finally {
      this.loading.set(false);
    }
  }

  protected async togglePublished(item: News): Promise<void> {
    this.pendingId.set(item.id);
    try {
      await this.newsRepository.setPublished(item.id, !item.isPublished);
      await this.reload();
    } catch (error) {
      this.errorMessage.set(this.describeError(error));
    } finally {
      this.pendingId.set(null);
    }
  }

  protected async togglePinned(item: News): Promise<void> {
    this.pendingId.set(item.id);
    try {
      await this.newsRepository.setPinned(item.id, !item.isPinned);
      await this.reload();
    } catch (error) {
      this.errorMessage.set(this.describeError(error));
    } finally {
      this.pendingId.set(null);
    }
  }

  protected async remove(item: News): Promise<void> {
    if (!confirm(`「${item.title}」を削除します。よろしいですか?`)) {
      return;
    }
    this.pendingId.set(item.id);
    try {
      await this.newsRepository.delete(item.id);
      await this.reload();
    } catch (error) {
      this.errorMessage.set(this.describeError(error));
    } finally {
      this.pendingId.set(null);
    }
  }

  private describeError(error: unknown): string {
    const detail = error instanceof Error ? error.message : String(error);
    return `お知らせの取得/更新に失敗しました: ${detail}`;
  }
}
