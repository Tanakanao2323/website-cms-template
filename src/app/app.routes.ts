import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./public/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'news',
    loadChildren: () => import('./public/news/news.routes').then((m) => m.NEWS_PUBLIC_ROUTES),
  },
  {
    path: 'admin/news',
    loadChildren: () => import('./admin/news/news.routes').then((m) => m.NEWS_ADMIN_ROUTES),
  },
];
