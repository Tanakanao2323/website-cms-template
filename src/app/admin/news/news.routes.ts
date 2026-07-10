import { Routes } from '@angular/router';

export const NEWS_ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./news-list.page').then((m) => m.NewsListPage),
  },
  {
    path: 'new',
    loadComponent: () => import('./news-form.page').then((m) => m.NewsFormPage),
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./news-form.page').then((m) => m.NewsFormPage),
  },
];
