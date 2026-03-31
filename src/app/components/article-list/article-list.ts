import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ArticleService } from '../../services/article.service';
import { Article } from '../../models/article.model';

@Component({
  selector: 'app-article-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './article-list.html',
  styleUrls: ['./article-list.scss']
})
export class ArticleListComponent implements OnInit {
  articles: Article[] = [];

  constructor(private articleService: ArticleService) {}

  ngOnInit(): void {
    this.articleService.articles$.subscribe(articles => {
      this.articles = articles;
    });
  }

  deleteArticle(id: string, event: Event): void {
    event.stopPropagation();
    if (confirm('Вы уверены, что хотите удалить эту статью?')) {
      this.articleService.deleteArticle(id);
    }
  }
}
