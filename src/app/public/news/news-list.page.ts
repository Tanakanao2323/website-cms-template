import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { News } from '../../core/news/news.model';
import { NewsRepository } from '../../core/news/news.repository';

@Component({
  selector: 'app-public-news-list-page',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './news-list.page.html',
  styleUrl: './news-list.page.scss',
})
export class PublicNewsListPage implements OnInit {
  private readonly newsRepository = inject(NewsRepository);

  protected readonly newsList = signal<News[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    try {
      this.newsList.set(await this.newsRepository.listPublished());
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      this.errorMessage.set(`お知らせの取得に失敗しました: ${detail}`);
    } finally {
      this.loading.set(false);
    }
  }
}
