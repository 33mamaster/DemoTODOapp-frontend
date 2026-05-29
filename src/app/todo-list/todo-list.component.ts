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
  newDescription = '';

  constructor(private todoService: TodoService) {
    this.todos = todoService.todos;
  }

  ngOnInit(): void {
    this.todoService.loadTodos();
  }

  add(): void {
    const desc = this.newDescription.trim();
    if (!desc) return;
    this.todoService.addTodo(desc);
    this.newDescription = '';
  }

  delete(id: string): void {
    this.todoService.deleteTodo(id);
  }
}
