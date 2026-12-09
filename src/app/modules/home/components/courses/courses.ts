import { Component, OnInit, inject, DestroyRef, ChangeDetectorRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SelectModule, SelectChangeEvent } from 'primeng/select';
import {
  Subject,
  Observable,
  debounceTime,
  switchMap,
  finalize,
  catchError,
  EMPTY
} from 'rxjs';
import { Category } from '../../../../model/category.model';
import { Course } from '../../../../model/course.model';
import { CategoryService } from '../../../../services/category.service';
import { CourseService } from '../../../../services/course.service';

@Component({
  selector: 'app-courses',
  imports: [FormsModule, RouterLink, SelectModule],
  templateUrl: './courses.html',
  styleUrl: './courses.css',
})
export class Courses implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly courseService = inject(CourseService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly search$ = new Subject<void>();

  private readonly allCategoryOption: Category = {
    id: 0,
    name: 'All Category',
    description: '',
    createdAt: '',
    updatedAt: '',
  };

  private categoryMap = new Map<number, string>();

  searchTerm = '';
  selectedCategory = 0;
  visibleCourses = 6;

  categories: Category[] = [this.allCategoryOption];
  courses: Course[] = [];

  isLoadingCategories = false;
  isLoadingCourses = false;
  categoryError = '';
  courseError = '';

  get displayedCourses(): Course[] {
    return this.courses.slice(0, this.visibleCourses);
  }

  ngOnInit(): void {
    this.loadCategories();
    this.listenToCourseSearch();
    this.triggerSearch();
  }

  onSearchChange(): void {
    this.triggerSearch();
  }

  onCategoryChange(event: SelectChangeEvent): void {
    this.selectedCategory = event.value || 0;
    this.triggerSearch();
  }

  searchNow(): void {
    this.fetchCourses()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => {
        this.courses = response.data.content;
        this.visibleCourses = 6;
        this.cdr.markForCheck();
      });
  }

  getCategoryName(categoryId: number): string {
    if (categoryId === 0) {
      return this.allCategoryOption.name;
    }
    return this.categoryMap.get(categoryId) ?? 'Uncategorized';
  }

  loadMore(): void {
    this.visibleCourses += 3;
  }

  onCourseImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.onerror = null;
    image.src = '/img/course-1.png';
  }

  private triggerSearch(): void {
    this.search$.next();
  }

  private fetchCourses(): Observable<{ data: { content: Course[] } }> {
    this.isLoadingCourses = true;
    this.courseError = '';
    this.cdr.markForCheck();

    const categoryFilter = this.selectedCategory === 0 ? null : this.selectedCategory;

    return this.courseService
      .getCourses(0, 10, categoryFilter, this.searchTerm)
      .pipe(
        catchError(() => {
          this.courseError = 'Unable to load courses.';
          this.courses = [];
          this.cdr.markForCheck();
          return EMPTY;
        }),
        finalize(() => {
          this.isLoadingCourses = false;
          this.cdr.markForCheck();
        })
      );
  }

  private loadCategories(): void {
    this.isLoadingCategories = true;
    this.categoryError = '';

    this.categoryService
      .getCategories()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (categories) => {
          const realCategories = categories.filter((c) => c.id !== 0);
          this.categoryMap = new Map(realCategories.map((c) => [c.id, c.name]));
          this.categories = [this.allCategoryOption, ...realCategories];
          this.isLoadingCategories = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.categoryError = 'Unable to load categories.';
          this.isLoadingCategories = false;
          this.cdr.markForCheck();
        },
      });
  }

  private listenToCourseSearch(): void {
    this.search$
      .pipe(
        debounceTime(400),
        switchMap(() => this.fetchCourses()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((response) => {
        this.courses = response.data.content;
        this.visibleCourses = 6;
        this.cdr.markForCheck();
      });
  }
}
