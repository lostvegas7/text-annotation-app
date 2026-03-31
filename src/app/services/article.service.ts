import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { Article } from '../models/article.model';

@Injectable({
  providedIn: 'root'
})
export class ArticleService {
  private readonly STORAGE_KEY = 'articles';
  private articlesSubject = new BehaviorSubject<Article[]>([]);
  articles$ = this.articlesSubject.asObservable();
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.loadArticles();
  }

  private loadArticles(): void {
    if (!this.isBrowser) {
      this.articlesSubject.next([]);
      return;
    }

    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      const articles = stored ? JSON.parse(stored) : [];
      this.articlesSubject.next(articles);
    } catch (error) {
      console.error('Error loading articles from localStorage:', error);
      this.articlesSubject.next([]);
    }
  }

  private saveArticles(articles: Article[]): void {
    if (!this.isBrowser) return;

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(articles));
      this.articlesSubject.next(articles);
    } catch (error) {
      console.error('Error saving articles to localStorage:', error);
    }
  }

  getArticles(): Observable<Article[]> {
    return this.articles$;
  }

  getArticle(id: string): Observable<Article | undefined> {
    return this.articles$.pipe(
      map(articles => articles.find(article => article.id === id))
    );
  }

  createArticle(article: Omit<Article, 'id' | 'createdAt' | 'updatedAt'>): Article {
    const newArticle: Article = {
      ...article,
      id: crypto.randomUUID ? crypto.randomUUID() : this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const currentArticles = this.articlesSubject.value;
    this.saveArticles([...currentArticles, newArticle]);
    return newArticle;
  }

  updateArticle(id: string, updates: Partial<Article>): void {
    const currentArticles = this.articlesSubject.value;
    const index = currentArticles.findIndex(a => a.id === id);
    if (index !== -1) {
      const updatedArticle = {
        ...currentArticles[index],
        ...updates,
        updatedAt: new Date()
      };
      currentArticles[index] = updatedArticle;
      this.saveArticles(currentArticles);
    }
  }

  deleteArticle(id: string): void {
    const currentArticles = this.articlesSubject.value;
    this.saveArticles(currentArticles.filter(a => a.id !== id));
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
}
