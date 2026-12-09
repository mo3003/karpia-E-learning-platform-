import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timeout } from 'rxjs';
import { Category } from '../../../../model/category.model';
import { Course } from '../../../../model/course.model';
import { CategoryService } from '../../../../services/category.service';
import { CourseService } from '../../../../services/course.service';

@Component({
  imports: [RouterLink],
  selector: 'app-categories',
  styleUrl: './categories.css',
  templateUrl: './categories.html',
})
export class Categories implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly courseService = inject(CourseService);
  private readonly destroyRef = inject(DestroyRef);

  isLoading = true;
  errorMessage = '';
  categories: Category[] = [];
  featuredCourse: Course | null = null;
  isLoadingCourse = true;
  courseError = '';

  ngOnInit(): void {
    this.loadFeaturedCourse();
    this.categoryService
      .getCategories()
      .pipe(timeout({ first: 10000 }), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (categories) => {
          this.categories = categories.filter((category) => category.id !== 0);
          this.isLoading = false;
        },
        error: () => {
          this.categories = [];
          this.errorMessage = 'Unable to load categories.';
          this.isLoading = false;
        },
      });
  }

  getCourseImage(course: Course): string {
    return course.thumbnailUrl || '/img/course-1.png';
  }

  onCourseImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.onerror = null;
    image.src = '/img/course-1.png';
  }

  private loadFeaturedCourse(): void {
    this.courseService
      .getCourses(0, 1, null, '')
      .pipe(timeout({ first: 10000 }), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.featuredCourse = response.data?.content?.[0] ?? null;
          this.isLoadingCourse = false;
        },
        error: () => {
          this.courseError = 'Unable to load an example course.';
          this.isLoadingCourse = false;
        },
      });
  }
}
