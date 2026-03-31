import { Routes } from '@angular/router';
import { ArticleListComponent } from './components/article-list/article-list';
import { ArticleEditorComponent } from './components/article-editor/article-editor';

export const routes: Routes = [
  { path: '', component: ArticleListComponent },
  { path: 'editor/:id', component: ArticleEditorComponent },
  { path: '**', redirectTo: '' }
];
