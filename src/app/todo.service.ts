import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, EMPTY } from 'rxjs';
import { Todo } from './todo';
import { environment } from '../environments/environment';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly _todos = signal<Todo[]>([]);
  private readonly _loadError = signal<string | null>(null);
  private readonly _mutationError = signal<string | null>(null);
  private readonly _loading = signal(false);

  readonly todos = this._todos.asReadonly();
  readonly loadError = this._loadError.asReadonly();
  readonly mutationError = this._mutationError.asReadonly();
  readonly loading = this._loading.asReadonly();

  constructor(private http: HttpClient) {}

  loadTodos(): void {
    this._loading.set(true);
    this.http.get<Todo[]>(`${API}/todos`).pipe(
      catchError(() => {
        this._loadError.set('Could not connect to the server. Is the API running?');
        this._loading.set(false);
        return EMPTY;
      })
    ).subscribe(todos => {
      this._loadError.set(null);
      this._todos.set(todos);
      this._loading.set(false);
    });
  }

  addTodo(description: string): void {
    this.http.post<Todo>(`${API}/todos`, { description }).pipe(
      catchError(() => {
        this._mutationError.set('Failed to add todo. Is the API running?');
        return EMPTY;
      })
    ).subscribe(() => {
      this._mutationError.set(null);
      this.loadTodos();
    });
  }

  deleteTodo(id: string): void {
    this.http.delete(`${API}/todos/${id}`).pipe(
      catchError(() => {
        this._mutationError.set('Failed to delete todo. Is the API running?');
        return EMPTY;
      })
    ).subscribe(() => {
      this._mutationError.set(null);
      this.loadTodos();
    });
  }
}
