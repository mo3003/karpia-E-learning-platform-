import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, timeout } from 'rxjs';
import { Category } from '../../../../model/category.model';
import { Course } from '../../../../model/course.model';
import { CategoryService } from '../../../../services/category.service';
import { CourseService } from '../../../../services/course.service';
import { environment } from '../../../../environment/environment';

type DynamicCourse = Course & {
  imageUrl?: string | null;
  price?: number | null;
  rating?: number | null;
  videosCount?: number | null;
  duration?: string | null;
  lessonsCount?: number | null;
};

@Component({
  imports: [RouterLink],
  selector: 'app-categories',
  styleUrl: './categories.css',
  templateUrl: './categories.html',
})
export class Categories implements OnInit {
  private readonly fallbackCourseImage = '/img/image%201.png';
  private readonly categoryService = inject(CategoryService);
  private readonly courseService = inject(CourseService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  isLoadingCategories = true;
  isLoadingCourses = false;
  categoryError = '';
  courseError = '';

  categories: Category[] = [];
  selectedCategoryId: number | null = null;
  courses: DynamicCourse[] = [];
  currentPage = 0;
  totalPages = 0;

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, page) => page);
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  selectCategory(categoryId: number): void {
    if (this.selectedCategoryId === categoryId && this.courses.length > 0) {
      return;
    }
    this.selectedCategoryId = categoryId;
    this.currentPage = 0;
    this.totalPages = 0;
    this.loadCoursesByCategory(categoryId, 0);
  }

  selectPage(page: number): void {
    if (
      page < 0 ||
      page >= this.totalPages ||
      page === this.currentPage ||
      this.selectedCategoryId === null
    ) {
      return;
    }
    this.currentPage = page;
    this.loadCoursesByCategory(this.selectedCategoryId, page);
  }

  goToPreviousPage(): void {
    this.selectPage(this.currentPage - 1);
  }

  goToNextPage(): void {
    this.selectPage(this.currentPage + 1);
  }

  retryCategories(): void {
    this.loadCategories();
  }

  retryCourses(): void {
    if (this.selectedCategoryId !== null) {
      this.loadCoursesByCategory(this.selectedCategoryId, this.currentPage);
    }
  }

  getCourseImage(course: DynamicCourse): string {
    if (course.id === 5) {
      return 'https://cdn.educba.com/academy/wp-content/uploads/2020/02/angular-features.jpg';
    }

    const raw = course.thumbnailUrl || course.imageUrl;
    if (!raw) return this.fallbackCourseImage;
    if (/^(https?:|data:|blob:)/i.test(raw)) return raw;

    const backendOrigin = environment.apiUrl.replace(/\/api(\/v1)?\/?$/, '');
    return `${backendOrigin}/${raw.replace(/^\/+/, '')}`;
  }

  onCourseImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.onerror = null;
    image.src = this.fallbackCourseImage;
  }

  private loadCategories(): void {
    this.isLoadingCategories = true;
    this.categoryError = '';

    this.categoryService
      .getCategories()
      .pipe(
        timeout({ first: 4000 }),
        finalize(() => {
          this.isLoadingCategories = false;
          this.cdr.markForCheck();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (categories) => {
          const valid = (categories ?? []).filter((c) => c.id !== 0);
          this.categories = valid;

          if (valid.length > 0) {
            this.selectedCategoryId = valid[0].id;
            this.currentPage = 0;
            this.totalPages = 0;
            this.loadCoursesByCategory(valid[0].id, 0);
          } else {
            this.courses = [];
            this.totalPages = 0;
          }
          this.cdr.markForCheck();
        },
        error: () => {
          this.categories = [];
          this.courses = [];
          this.categoryError = 'Unable to load categories.';
          this.cdr.markForCheck();
        },
      });
  }

  private loadCoursesByCategory(categoryId: number, page: number): void {
    this.isLoadingCourses = true;
    this.courseError = '';

    this.courseService
      .getCourses(page, 10, categoryId, '')
      .pipe(
        timeout({ first: 6000 }),
        finalize(() => {
          this.isLoadingCourses = false;
          this.cdr.markForCheck();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response) => {
          const content = response?.data?.content ?? [];
          this.courses = (content as DynamicCourse[]).slice(0, 10);
          this.totalPages = response?.data?.totalPages ?? 0;
          if (this.totalPages > 0 && this.currentPage >= this.totalPages) {
            this.currentPage = this.totalPages - 1;
          }
          this.cdr.markForCheck();
        },
        error: () => {
          this.courses = [];
          this.totalPages = 0;
          this.courseError = 'Unable to load courses for this category.';
          this.cdr.markForCheck();
        },
      });
  }
}
