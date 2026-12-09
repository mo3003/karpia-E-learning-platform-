import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, finalize, of, switchMap, timeout } from 'rxjs';
import { Course } from '../../../../model/course.model';
import { CourseChapter } from '../../../../model/course.chapter.model';
import { CategoryService } from '../../../../services/category.service';
import { CourseService } from '../../../../services/course.service';
import { CourseChapterService } from '../../../../services/course.chapter.service';
import { environment } from '../../../../environment/environment';

interface CourseDetailResponse {
  data?: Course & {
    chapters?: CourseChapter[];
    relatedCourses?: Course[];
  };
}

@Component({
  selector: 'app-course-details',
  imports: [RouterLink],
  templateUrl: './course-details.html',
  styleUrl: './course-details.css',
})
export class CourseDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly courseService = inject(CourseService);
  private readonly categoryService = inject(CategoryService);
  private readonly chapterService = inject(CourseChapterService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  private categoryMap = new Map<number, string>();
  private embedUrlCache = new Map<string, SafeResourceUrl>();

  course: Course | null = null;
  chapters: CourseChapter[] = [];
  relatedCourses: Course[] = [];
  expandedChapterIndex = 0;

  isLoading = false;
  isLoadingChapters = false;
  isLoadingRelatedCourses = false;
  errorMessage = '';
  chapterErrorMessage = '';
  relatedCoursesError = '';

  ngOnInit(): void {
    this.loadCategories();
    this.listenToRouteCourse();
  }

  toggleChapter(index: number): void {
    this.expandedChapterIndex = this.expandedChapterIndex === index ? -1 : index;
  }

  getCategoryName(categoryId?: number): string {
    if (!categoryId) {
      return 'Uncategorized';
    }
    return this.categoryMap.get(categoryId) ?? 'Uncategorized';
  }

  getCourseThumbnail(course: Course | null | undefined): string {
    if (!course) return '/img/course-1.png';
    const media = course as Course & {
      imageUrl?: string | null;
      image?: string | null;
      thumbnail?: string | null;
    };
    const raw =
      media.thumbnailUrl || media.imageUrl || media.thumbnail || media.image;
    return this.mediaUrl(raw) || '/img/course-1.png';
  }

  mediaUrl(url?: string | null): string {
    if (!url) return '';
    if (/^(https?:|data:|blob:)/i.test(url)) return url;

    const backendOrigin = environment.apiUrl.replace(/\/api(\/v1)?\/?$/, '');
    return `${backendOrigin}/${url.replace(/^\/+/, '')}`;
  }

  getSafeYouTubeEmbedUrl(rawUrl?: string | null): SafeResourceUrl | null {
    if (!rawUrl) return null;

    const embedUrl = this.toYouTubeEmbedUrl(rawUrl);
    if (!embedUrl) return null;

    const cached = this.embedUrlCache.get(embedUrl);
    if (cached) return cached;

    const trusted = this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
    this.embedUrlCache.set(embedUrl, trusted);
    return trusted;
  }

  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.onerror = null;
    image.src = '/img/course-1.png';
  }

  private toYouTubeEmbedUrl(rawUrl: string): string | null {
    try {
      const parsed = new URL(rawUrl);
      let videoId = '';

      if (parsed.hostname.includes('youtu.be')) {
        videoId = parsed.pathname.replace(/^\/+/, '').trim();
      } else if (parsed.hostname.includes('youtube.com')) {
        if (parsed.pathname.startsWith('/embed/')) {
          videoId = parsed.pathname.replace('/embed/', '').split('/')[0];
        } else {
          videoId = parsed.searchParams.get('v') ?? '';
        }
      }

      if (!videoId) return null;

      const startParam =
        parsed.searchParams.get('t') ?? parsed.searchParams.get('start');
      const startSeconds = startParam ? this.parseStartSeconds(startParam) : 0;
      const query = startSeconds > 0 ? `?start=${startSeconds}` : '';

      return `https://www.youtube.com/embed/${videoId}${query}`;
    } catch {
      return null;
    }
  }

  private parseStartSeconds(raw: string): number {
    if (/^\d+$/.test(raw)) {
      return Number(raw);
    }
    const match = raw.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
    if (!match) return 0;
    const hours = Number(match[1] ?? 0);
    const minutes = Number(match[2] ?? 0);
    const seconds = Number(match[3] ?? 0);
    return hours * 3600 + minutes * 60 + seconds;
  }

  private loadCategories(): void {
    this.categoryService
      .getCategories()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (categories) => {
          this.categoryMap = new Map(categories.map((c) => [c.id, c.name]));
        },
        error: () => {},
      });
  }

  private listenToRouteCourse(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const courseId = Number(params.get('id'));
          if (!courseId) {
            this.isLoading = false;
            this.errorMessage = 'Invalid course ID.';
            this.course = null;
            this.chapters = [];
            this.chapterErrorMessage = '';
            this.relatedCourses = [];
            this.cdr.markForCheck();
            return of(null);
          }

          this.isLoading = true;
          this.errorMessage = '';
          this.chapterErrorMessage = '';
          this.relatedCoursesError = '';
          this.chapters = [];
          this.relatedCourses = [];
          this.expandedChapterIndex = 0;

          return this.courseService.getCourseById(courseId).pipe(
            timeout({ first: 10000 }),
            catchError(() => {
              this.errorMessage = 'Unable to load course details.';
              this.course = null;
              this.chapters = [];
              return of(null);
            }),
            finalize(() => {
              this.isLoading = false;
              this.cdr.markForCheck();
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((response: CourseDetailResponse | Course | null) => {
        if (!response) return;

        const payload =
          'data' in response && response.data
            ? response.data
            : (response as CourseDetailResponse['data'] & Course);

        this.course = payload ?? null;
        if (!this.course) {
          this.cdr.markForCheck();
          return;
        }

        this.loadChapters(this.course.id);

        if (payload?.relatedCourses?.length) {
          this.relatedCourses = payload.relatedCourses
            .filter((item) => item.id !== this.course!.id)
            .slice(0, 6);
        } else {
          this.loadRelatedCourses(this.course.categoryId, this.course.id);
        }
        this.cdr.markForCheck();
      });
  }

  private loadChapters(courseId: number): void {
    this.isLoadingChapters = true;
    this.chapterErrorMessage = '';

    this.chapterService
      .getChaptersByCourseId(courseId)
      .pipe(
        timeout({ first: 10000 }),
        finalize(() => {
          this.isLoadingChapters = false;
          this.cdr.markForCheck();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (chapters) => {
          this.chapters = chapters;
          this.cdr.markForCheck();
        },
        error: (error: { status?: number }) => {
          this.chapters = [];
          this.chapterErrorMessage =
            error.status === 401 || error.status === 403
              ? 'The server denied access to these lessons. Sign in again and check that your account is allowed to view this course.'
              : 'Could not load this course’s lessons. Please try again later.';
          this.cdr.markForCheck();
        },
      });
  }

  private loadRelatedCourses(
    categoryId: number | undefined,
    currentCourseId: number
  ): void {
    this.isLoadingRelatedCourses = true;
    this.relatedCoursesError = '';

    this.courseService
      .getCourses(0, 7, categoryId ?? null, '')
      .pipe(
        timeout({ first: 10000 }),
        finalize(() => {
          this.isLoadingRelatedCourses = false;
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (res: { data?: { content?: Course[] }; content?: Course[] }) => {
          const list = res?.data?.content ?? res?.content ?? [];
          this.relatedCourses = list
            .filter((item) => item.id !== currentCourseId)
            .slice(0, 6);
        },
        error: () => {
          this.relatedCourses = [];
          this.relatedCoursesError = 'Unable to load related courses.';
        },
      });
  }
}
