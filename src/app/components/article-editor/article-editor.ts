import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ArticleService } from '../../services/article.service';
import { AnnotationService } from '../../services/annotation.service';
import { TextAnnotatorComponent } from '../text-annotator/text-annotator';
import { Article } from '../../models/article.model';

@Component({
  selector: 'app-article-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TextAnnotatorComponent],
  templateUrl: './article-editor.html',
  styleUrls: ['./article-editor.scss']
})
export class ArticleEditorComponent implements OnInit, OnDestroy {
  article: Article = {
    id: '',
    title: '',
    content: '',
    createdAt: new Date(),
    updatedAt: new Date()
  };
  isEditMode = false;
  isViewMode = false;
  private subscriptions: Subscription = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private articleService: ArticleService,
    private annotationService: AnnotationService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id && id !== 'new') {
      this.isEditMode = true;
      this.loadArticle(id);
    } else if (id === 'new') {
      this.isEditMode = true;
      this.isViewMode = false;
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadArticle(id: string): void {
    this.subscriptions.add(
      this.articleService.getArticle(id).subscribe(article => {
        if (article) {
          this.article = article;
          this.isViewMode = true;
        } else {
          this.router.navigate(['/']);
        }
      })
    );
  }

  saveArticle(): void {
    if (!this.article.title.trim()) {
      alert('Введите название статьи');
      return;
    }

    if (this.article.id) {
      this.articleService.updateArticle(this.article.id, {
        title: this.article.title,
        content: this.article.content
      });
    } else {
      const newArticle = this.articleService.createArticle({
        title: this.article.title,
        content: this.article.content
      });
      this.router.navigate(['/editor', newArticle.id]);
    }
    this.isViewMode = true;
  }

  editArticle(): void {
    this.isViewMode = false;
    this.isEditMode = true;
  }

  cancelEdit(): void {
    if (this.article.id) {
      this.loadArticle(this.article.id);
      this.isViewMode = true;
    } else {
      this.router.navigate(['/']);
    }
  }

  deleteArticle(): void {
    if (confirm('Вы уверены, что хотите удалить эту статью?')) {
      this.annotationService.deleteAnnotationsByArticle(this.article.id);
      this.articleService.deleteArticle(this.article.id);
      this.router.navigate(['/']);
    }
  }
}
