import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Todo } from './todo';
import { environment } from '../environments/environment';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly _todos = signal<Todo[]>([]);
  readonly todos = this._todos.asReadonly();

  constructor(private http: HttpClient) {}

  loadTodos(): void {
    this.http.get<Todo[]>(`${API}/todos`).subscribe(todos => this._todos.set(todos));
  }

  addTodo(description: string): void {
    this.http.post<Todo>(`${API}/todos`, { description }).subscribe(todo =>
      this._todos.update(todos => [...todos, todo])
    );
  }

  deleteTodo(id: string): void {
    this.http.delete(`${API}/todos/${id}`).subscribe(() =>
      this._todos.update(todos => todos.filter(t => t.id !== id))
    );
  }
}
