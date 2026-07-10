import { Routes } from '@angular/router';

export const NEWS_PUBLIC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./news-list.page').then((m) => m.PublicNewsListPage),
  },
  {
    path: ':slug',
    loadComponent: () => import('./news-detail.page').then((m) => m.PublicNewsDetailPage),
  },
];
