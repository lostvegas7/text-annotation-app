import { Component, ElementRef, ViewChild, Input, OnInit, OnDestroy, AfterViewInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnnotationService } from '../../services/annotation.service';
import { Annotation, AnnotationColor } from '../../models/annotation.model';

@Component({
  selector: 'app-text-annotator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './text-annotator.html',
  styleUrls: ['./text-annotator.scss']
})
export class TextAnnotatorComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('textContainer') textContainer!: ElementRef;
  @Input() articleId!: string;
  @Input() content!: string;

  annotations: Annotation[] = [];
  selectedText = '';
  showAnnotationModal = false;
  selectedColor: AnnotationColor = 'yellow';
  annotationNote = '';
  currentSelection: { startOffset: number; endOffset: number; text: string } | null = null;
  isBrowser: boolean;

  colors: { value: AnnotationColor; label: string; class: string }[] = [
    { value: 'yellow', label: 'Желтый', class: 'annotation-yellow' },
    { value: 'green', label: 'Зеленый', class: 'annotation-green' },
    { value: 'blue', label: 'Синий', class: 'annotation-blue' },
    { value: 'pink', label: 'Розовый', class: 'annotation-pink' },
    { value: 'orange', label: 'Оранжевый', class: 'annotation-orange' }
  ];

  private hoverTimeout: any;
  private currentTooltip: HTMLElement | null = null;

  constructor(
    private annotationService: AnnotationService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.annotationService.getAnnotationsByArticle(this.articleId).subscribe(annotations => {
      this.annotations = annotations;
      if (this.isBrowser) {
        this.applyAnnotations();
      }
    });
  }

  ngAfterViewInit(): void {
    if (this.isBrowser) {
      this.renderContent();
    }
  }

  ngOnDestroy(): void {
    if (this.hoverTimeout) {
      clearTimeout(this.hoverTimeout);
    }
    if (this.isBrowser) {
      this.hideTooltip();
    }
  }

  private renderContent(): void {
    if (this.isBrowser && this.textContainer) {
      this.textContainer.nativeElement.innerHTML = this.escapeHtml(this.content);
      this.applyAnnotations();
    }
  }

  private escapeHtml(text: string): string {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  private applyAnnotations(): void {
    if (!this.isBrowser || !this.textContainer) return;

    let html = this.escapeHtml(this.content);
    const sortedAnnotations = [...this.annotations].sort((a, b) => b.startOffset - a.startOffset);

    for (const annotation of sortedAnnotations) {
      // Проверяем, что индексы в пределах строки
      if (annotation.startOffset < 0 || annotation.endOffset > html.length) {
        console.warn('Annotation out of bounds:', annotation);
        continue;
      }

      const before = html.substring(0, annotation.startOffset);
      const selected = html.substring(annotation.startOffset, annotation.endOffset);
      const after = html.substring(annotation.endOffset);

      const colorClass = this.getColorClass(annotation.color);

      const annotatedHtml = `<span class="annotation ${colorClass}"
                                   data-annotation-id="${annotation.id}"
                                   data-note="${this.escapeHtml(annotation.note)}">
                                ${selected}
                              </span>`;
      html = before + annotatedHtml + after;
    }

    this.textContainer.nativeElement.innerHTML = html;
    this.attachEventListeners();
  }

  private getColorClass(color: AnnotationColor): string {
    switch (color) {
      case 'yellow': return 'annotation-yellow';
      case 'green': return 'annotation-green';
      case 'blue': return 'annotation-blue';
      case 'pink': return 'annotation-pink';
      case 'orange': return 'annotation-orange';
      default: return 'annotation-yellow';
    }
  }

  private attachEventListeners(): void {
    if (!this.isBrowser || !this.textContainer) return;

    const annotations = this.textContainer.nativeElement.querySelectorAll('.annotation');
    annotations.forEach((el: HTMLElement) => {
      el.removeEventListener('mouseenter', this.handleMouseEnter);
      el.removeEventListener('mouseleave', this.handleMouseLeave);
      el.addEventListener('mouseenter', this.handleMouseEnter);
      el.addEventListener('mouseleave', this.handleMouseLeave);
    });
  }

  private handleMouseEnter = (event: MouseEvent): void => {
    const target = event.target as HTMLElement;
    const note = target.getAttribute('data-note');
    const annotationId = target.getAttribute('data-annotation-id');

    if (note && annotationId) {
      this.hoverTimeout = setTimeout(() => {
        this.showTooltip(target, note);
      }, 300);
    }
  }

  private handleMouseLeave = (): void => {
    if (this.hoverTimeout) {
      clearTimeout(this.hoverTimeout);
    }
    this.hideTooltip();
  }

  private showTooltip(element: HTMLElement, text: string): void {
    if (!this.isBrowser) return;

    this.hideTooltip();

    const tooltip = document.createElement('div');
    tooltip.className = 'annotation-tooltip';
    tooltip.textContent = text;
    document.body.appendChild(tooltip);

    const rect = element.getBoundingClientRect();
    const top = rect.top - tooltip.offsetHeight - 10;
    const left = rect.left + rect.width / 2 - tooltip.offsetWidth / 2;

    tooltip.style.top = `${Math.max(10, top)}px`;
    tooltip.style.left = `${Math.max(10, left)}px`;

    this.currentTooltip = tooltip;

    setTimeout(() => {
      this.hideTooltip();
    }, 5000);
  }

  private hideTooltip(): void {
    if (this.isBrowser && this.currentTooltip) {
      this.currentTooltip.remove();
      this.currentTooltip = null;
    }
  }

  onTextSelection(): void {
    if (!this.isBrowser) return;

    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
      const range = selection.getRangeAt(0);
      const container = this.textContainer.nativeElement;

      if (!container.contains(range.commonAncestorContainer)) {
        selection.removeAllRanges();
        return;
      }

      const preSelectionRange = range.cloneRange();
      preSelectionRange.selectNodeContents(container);
      preSelectionRange.setEnd(range.startContainer, range.startOffset);
      const startOffset = preSelectionRange.toString().length;
      const endOffset = startOffset + selection.toString().length;

      this.currentSelection = {
        startOffset,
        endOffset,
        text: selection.toString()
      };
      this.selectedText = selection.toString();
      this.showAnnotationModal = true;
      this.annotationNote = '';
      this.selectedColor = 'yellow';

      selection.removeAllRanges();
    }
  }

  saveAnnotation(): void {
    if (this.currentSelection && this.annotationNote.trim()) {
      this.annotationService.addAnnotation({
        articleId: this.articleId,
        text: this.currentSelection.text,
        startOffset: this.currentSelection.startOffset,
        endOffset: this.currentSelection.endOffset,
        color: this.selectedColor,
        note: this.annotationNote
      });

      this.closeModal();
      setTimeout(() => {
        this.renderContent();
      }, 100);
    }
  }

  closeModal(): void {
    this.showAnnotationModal = false;
    this.currentSelection = null;
    this.selectedText = '';
    this.annotationNote = '';
  }

  deleteAnnotation(annotationId: string, event: Event): void {
    event.stopPropagation();
    if (confirm('Удалить эту аннотацию?')) {
      this.annotationService.deleteAnnotation(annotationId);
      setTimeout(() => {
        this.renderContent();
      }, 100);
    }
  }
}
