import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TodoService } from './todo.service';
import { environment } from '../environments/environment';

const API = environment.apiUrl;

const TODO_1 = { id: '1', description: 'First', createdAt: '2024-01-01T00:00:00Z' };
const TODO_2 = { id: '2', description: 'Second', createdAt: '2024-01-02T00:00:00Z' };

describe('TodoService', () => {
  let service: TodoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(TodoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  describe('loadTodos', () => {
    it('sets loading to true while request is in flight', () => {
      service.loadTodos();
      expect(service.loading()).toBe(true);
      http.expectOne(`${API}/todos`).flush([]);
    });

    it('sets todos and clears loading and errors on success', () => {
      service.loadTodos();
      http.expectOne(`${API}/todos`).flush([TODO_1, TODO_2]);
      expect(service.todos()).toEqual([TODO_1, TODO_2]);
      expect(service.loading()).toBe(false);
      expect(service.loadError()).toBeNull();
      expect(service.mutationError()).toBeNull();
    });

    it('sets loadError and clears loading on failure', () => {
      service.loadTodos();
      http.expectOne(`${API}/todos`).error(new ProgressEvent('error'));
      expect(service.loadError()).toBeTruthy();
      expect(service.loading()).toBe(false);
    });

    it('cancels an in-flight request when called again', () => {
      service.loadTodos();
      service.loadTodos();
      const requests = http.match(`${API}/todos`);
      expect(requests.length).toBe(2);
      expect(requests[0].cancelled).toBe(true);
      requests[1].flush([TODO_2]);
      expect(service.todos()).toEqual([TODO_2]);
    });
  });

  describe('addTodo', () => {
    it('posts to the API with the description', () => {
      service.addTodo('New task').subscribe();
      const req = http.expectOne(`${API}/todos`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ description: 'New task' });
      req.flush(TODO_1);
    });

    it('appends the returned todo directly when list is healthy', () => {
      let emitted = false;
      service.addTodo('New task').subscribe({ next: () => emitted = true });
      http.expectOne({ method: 'POST' }).flush(TODO_1);
      http.expectNone({ method: 'GET' });
      expect(service.todos()).toEqual([TODO_1]);
      expect(service.mutationError()).toBeNull();
      expect(emitted).toBe(true);
    });

    it('calls loadTodos when list is in error state', () => {
      service.loadTodos();
      http.expectOne({ method: 'GET' }).error(new ProgressEvent('error'));
      expect(service.loadError()).toBeTruthy();

      service.addTodo('New task').subscribe();
      http.expectOne({ method: 'POST' }).flush(TODO_1);
      http.expectOne({ method: 'GET' }).flush([TODO_1]);
      expect(service.todos()).toEqual([TODO_1]);
      expect(service.loadError()).toBeNull();
    });

    it('sets mutationError and does not emit on failure', () => {
      let emitted = false;
      service.addTodo('New task').subscribe({ next: () => emitted = true });
      http.expectOne({ method: 'POST' }).error(new ProgressEvent('error'));
      expect(service.mutationError()).toBeTruthy();
      expect(emitted).toBe(false);
    });
  });

  describe('deleteTodo', () => {
    it('sends a DELETE request for the correct id', () => {
      service.deleteTodo('1').subscribe();
      const req = http.expectOne(`${API}/todos/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('removes the todo directly when list is healthy', () => {
      service.loadTodos();
      http.expectOne({ method: 'GET' }).flush([TODO_1, TODO_2]);

      service.deleteTodo('1').subscribe();
      http.expectOne({ method: 'DELETE' }).flush(null);
      http.expectNone({ method: 'GET' });
      expect(service.todos()).toEqual([TODO_2]);
      expect(service.mutationError()).toBeNull();
    });

    it('calls loadTodos when list is in error state', () => {
      service.loadTodos();
      http.expectOne({ method: 'GET' }).error(new ProgressEvent('error'));
      expect(service.loadError()).toBeTruthy();

      service.deleteTodo('1').subscribe();
      http.expectOne({ method: 'DELETE' }).flush(null);
      http.expectOne({ method: 'GET' }).flush([TODO_2]);
      expect(service.todos()).toEqual([TODO_2]);
      expect(service.loadError()).toBeNull();
    });

    it('sets mutationError and does not emit on failure', () => {
      let emitted = false;
      service.deleteTodo('1').subscribe({ next: () => emitted = true });
      http.expectOne({ method: 'DELETE' }).error(new ProgressEvent('error'));
      expect(service.mutationError()).toBeTruthy();
      expect(emitted).toBe(false);
    });
  });
});
