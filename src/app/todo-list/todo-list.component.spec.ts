import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TodoListComponent } from './todo-list.component';
import { TodoService } from '../todo.service';

const TODO_1 = { id: '1', description: 'First', createdAt: '2024-01-01T00:00:00Z' };
const TODO_2 = { id: '2', description: 'Second', createdAt: '2024-01-02T00:00:00Z' };

function createMockService() {
  return {
    todos: signal([]),
    loadError: signal<string | null>(null),
    mutationError: signal<string | null>(null),
    loading: signal(false),
    loadTodos: jest.fn(),
    addTodo: jest.fn().mockReturnValue(of(undefined)),
    deleteTodo: jest.fn().mockReturnValue(of(undefined)),
  };
}

describe('TodoListComponent', () => {
  let fixture: ComponentFixture<TodoListComponent>;
  let component: TodoListComponent;
  let serviceMock: ReturnType<typeof createMockService>;

  beforeEach(async () => {
    serviceMock = createMockService();

    await TestBed.configureTestingModule({
      declarations: [TodoListComponent],
      imports: [
        NoopAnimationsModule,
        FormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatListModule,
        MatProgressSpinnerModule,
      ],
      providers: [{ provide: TodoService, useValue: serviceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('calls loadTodos on init', () => {
    expect(serviceMock.loadTodos).toHaveBeenCalledTimes(1);
  });

  it('shows spinner while loading', () => {
    serviceMock.loading.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('mat-spinner')).toBeTruthy();
  });

  it('shows load error banner when loadError is set', () => {
    serviceMock.loadError.set('Could not connect');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.error-banner')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.error-banner').textContent).toContain('Could not connect');
  });

  it('shows todo items', () => {
    serviceMock.todos.set([TODO_1, TODO_2]);
    fixture.detectChanges();
    const items = fixture.nativeElement.querySelectorAll('mat-list-item');
    expect(items.length).toBe(2);
  });

  it('shows "No todos yet" when list is empty', () => {
    serviceMock.todos.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No todos yet');
  });

  it('disables add button when input is empty', () => {
    component.newDescription = '';
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button[mat-flat-button]');
    expect(button.disabled).toBe(true);
  });

  it('enables add button when input has text', () => {
    component.newDescription = 'Something';
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button[mat-flat-button]');
    expect(button.disabled).toBe(false);
  });

  it('calls addTodo and clears input on add()', () => {
    component.newDescription = 'New task';
    component.add();
    expect(serviceMock.addTodo).toHaveBeenCalledWith('New task');
    expect(component.newDescription).toBe('');
  });

  it('does not call addTodo when input is whitespace', () => {
    component.newDescription = '   ';
    component.add();
    expect(serviceMock.addTodo).not.toHaveBeenCalled();
  });

  it('calls deleteTodo with the correct id', () => {
    component.delete('1');
    expect(serviceMock.deleteTodo).toHaveBeenCalledWith('1');
  });

  it('calls loadTodos on reload()', () => {
    serviceMock.loadTodos.mockClear();
    component.reload();
    expect(serviceMock.loadTodos).toHaveBeenCalledTimes(1);
  });
});
