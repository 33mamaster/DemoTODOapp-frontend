import { Injectable, OnDestroy, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, EMPTY, map, Observable, Subject, switchMap, tap } from 'rxjs';
import { Todo } from './todo';
import { environment } from '../environments/environment';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class TodoService implements OnDestroy {
  private readonly _todos = signal<Todo[]>([]);
  private readonly _loadError = signal<string | null>(null);
  private readonly _mutationError = signal<string | null>(null);
  private readonly _loading = signal(false);
  private readonly loadTrigger$ = new Subject<void>();

  readonly todos = this._todos.asReadonly();
  readonly loadError = this._loadError.asReadonly();
  readonly mutationError = this._mutationError.asReadonly();
  readonly loading = this._loading.asReadonly();

  constructor(private http: HttpClient) {
    this.loadTrigger$.pipe(
      tap(() => this._loading.set(true)),
      switchMap(() =>
        this.http.get<Todo[]>(`${API}/todos`).pipe(
          catchError(() => {
            this._loadError.set('Could not connect to the server. Is the API running?');
            this._loading.set(false);
            return EMPTY;
          })
        )
      )
    ).subscribe(todos => {
      this._loadError.set(null);
      this._mutationError.set(null);
      this._todos.set(todos);
      this._loading.set(false);
    });
  }

  ngOnDestroy(): void {
    this.loadTrigger$.complete();
  }

  loadTodos(): void {
    this._loading.set(true);
    this.loadTrigger$.next();
  }

  addTodo(description: string): Observable<void> {
    return this.handleMutation(
      this.http.post<Todo>(`${API}/todos`, { description }).pipe(
        tap(todo => {
          if (this._loadError()) {
            this.loadTodos();
          } else {
            this._todos.update(todos => [...todos, todo]);
          }
        }),
        map(() => void 0)
      ),
      'Failed to add todo. Is the API running?'
    );
  }

  deleteTodo(id: string): Observable<void> {
    return this.handleMutation(
      this.http.delete(`${API}/todos/${id}`).pipe(
        tap(() => {
          if (this._loadError()) {
            this.loadTodos();
          } else {
            this._todos.update(todos => todos.filter(t => t.id !== id));
          }
        }),
        map(() => void 0)
      ),
      'Failed to delete todo. Is the API running?'
    );
  }

  private handleMutation<T>(source$: Observable<T>, errorMsg: string): Observable<T> {
    return source$.pipe(
      tap({ next: () => this._mutationError.set(null) }),
      catchError(() => {
        this._mutationError.set(errorMsg);
        return EMPTY;
      })
    );
  }
}
