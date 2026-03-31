import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';
import { Annotation } from '../models/annotation.model';

@Injectable({
  providedIn: 'root'
})
export class AnnotationService {
  private readonly STORAGE_KEY = 'annotations';
  private annotationsSubject = new BehaviorSubject<Annotation[]>([]);
  annotations$ = this.annotationsSubject.asObservable();
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.loadAnnotations();
  }

  private loadAnnotations(): void {
    if (!this.isBrowser) {
      this.annotationsSubject.next([]);
      return;
    }

    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      let annotations: Annotation[] = stored ? JSON.parse(stored) : [];

      // Преобразуем даты из строк обратно в объекты Date
      annotations = annotations.map(ann => ({
        ...ann,
        createdAt: new Date(ann.createdAt)
      }));

      this.annotationsSubject.next(annotations);
    } catch (error) {
      console.error('Error loading annotations from localStorage:', error);
      this.annotationsSubject.next([]);
    }
  }

  private saveAnnotations(annotations: Annotation[]): void {
    if (!this.isBrowser) return;

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(annotations));
      this.annotationsSubject.next(annotations);
    } catch (error) {
      console.error('Error saving annotations to localStorage:', error);
    }
  }

  getAnnotationsByArticle(articleId: string): Observable<Annotation[]> {
    return new Observable(observer => {
      this.annotations$.subscribe(annotations => {
        const filtered = annotations.filter(a => a.articleId === articleId);
        observer.next(filtered);
      });
    });
  }

  addAnnotation(annotation: Omit<Annotation, 'id' | 'createdAt'>): Annotation {
    const newAnnotation: Annotation = {
      ...annotation,
      id: this.generateId(),
      createdAt: new Date()
    };
    const current = this.annotationsSubject.value;
    this.saveAnnotations([...current, newAnnotation]);
    return newAnnotation;
  }

  updateAnnotation(id: string, updates: Partial<Annotation>): void {
    const current = this.annotationsSubject.value;
    const index = current.findIndex(a => a.id === id);
    if (index !== -1) {
      current[index] = { ...current[index], ...updates };
      this.saveAnnotations(current);
    }
  }

  deleteAnnotation(id: string): void {
    const current = this.annotationsSubject.value;
    this.saveAnnotations(current.filter(a => a.id !== id));
  }

  deleteAnnotationsByArticle(articleId: string): void {
    const current = this.annotationsSubject.value;
    this.saveAnnotations(current.filter(a => a.articleId !== articleId));
  }

  private generateId(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
}
