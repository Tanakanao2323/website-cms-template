import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { NewsFormValue } from '../../core/news/news.model';
import { NewsRepository } from '../../core/news/news.repository';

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toDateTimeLocalValue(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromDateTimeLocalValue(local: string): string | null {
  if (!local) {
    return null;
  }
  return new Date(local).toISOString();
}

@Component({
  selector: 'app-news-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './news-form.page.html',
  styleUrl: './news-form.page.scss',
})
export class NewsFormPage implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly newsRepository = inject(NewsRepository);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly editingId = signal<string | null>(null);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  private slugTouchedByUser = false;

  protected readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required]],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(-[a-z0-9]+)*$/)]],
    body: ['', [Validators.required]],
    thumbnailUrl: [''],
    publishedAt: [toDateTimeLocalValue(new Date().toISOString())],
    isPublished: [false],
    isPinned: [false],
    sortOrder: [0],
  });

  get isEditMode(): boolean {
    return this.editingId() !== null;
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.editingId.set(id);
      void this.loadForEdit(id);
    }
  }

  private async loadForEdit(id: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);
    try {
      const news = await this.newsRepository.getByIdForAdmin(id);
      if (!news) {
        this.errorMessage.set('お知らせが見つかりませんでした。');
        return;
      }
      this.slugTouchedByUser = true;
      this.form.patchValue({
        title: news.title,
        slug: news.slug,
        body: news.body,
        thumbnailUrl: news.thumbnailUrl ?? '',
        publishedAt: news.publishedAt ? toDateTimeLocalValue(news.publishedAt) : '',
        isPublished: news.isPublished,
        isPinned: news.isPinned,
        sortOrder: news.sortOrder,
      });
    } catch (error) {
      this.errorMessage.set(this.describeError(error));
    } finally {
      this.loading.set(false);
    }
  }

  protected onTitleInput(): void {
    if (this.slugTouchedByUser) {
      return;
    }
    this.form.controls.slug.setValue(slugify(this.form.controls.title.value), { emitEvent: false });
  }

  protected onSlugInput(): void {
    this.slugTouchedByUser = true;
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const value: NewsFormValue = {
      title: raw.title,
      slug: raw.slug,
      body: raw.body,
      thumbnailUrl: raw.thumbnailUrl || null,
      publishedAt: fromDateTimeLocalValue(raw.publishedAt),
      isPublished: raw.isPublished,
      isPinned: raw.isPinned,
      sortOrder: raw.sortOrder,
    };

    this.saving.set(true);
    this.errorMessage.set(null);
    try {
      if (this.isEditMode) {
        await this.newsRepository.update(this.editingId()!, value);
      } else {
        await this.newsRepository.create(value);
      }
      void this.router.navigate(['/admin/news']);
    } catch (error) {
      this.errorMessage.set(this.describeError(error));
    } finally {
      this.saving.set(false);
    }
  }

  private describeError(error: unknown): string {
    const detail = error instanceof Error ? error.message : String(error);
    if (detail.includes('duplicate key') || detail.includes('news_slug_key')) {
      return 'このスラッグは既に使用されています。別の値を入力してください。';
    }
    return `保存に失敗しました: ${detail}`;
  }
}
