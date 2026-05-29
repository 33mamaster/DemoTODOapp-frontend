import { Component, OnInit, Signal } from '@angular/core';
import { TodoService } from '../todo.service';
import { Todo } from '../todo';

@Component({
  selector: 'app-todo-list',
  standalone: false,
  templateUrl: './todo-list.component.html',
  styleUrl: './todo-list.component.css'
})
export class TodoListComponent implements OnInit {
  readonly todos: Signal<Todo[]>;
  readonly loadError: Signal<string | null>;
  readonly mutationError: Signal<string | null>;
  readonly loading: Signal<boolean>;
  newDescription = '';

  constructor(private todoService: TodoService) {
    this.todos = todoService.todos;
    this.loadError = todoService.loadError;
    this.mutationError = todoService.mutationError;
    this.loading = todoService.loading;
  }

  ngOnInit(): void {
    this.todoService.loadTodos();
  }

  reload(): void {
    this.todoService.loadTodos();
  }

  add(): void {
    const desc = this.newDescription.trim();
    if (!desc) return;
    this.todoService.addTodo(desc).subscribe({
      next: () => { this.newDescription = ''; }
    });
  }

  delete(id: string): void {
    this.todoService.deleteTodo(id).subscribe();
  }
}
