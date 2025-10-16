import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Todo } from '../models/todo';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private http = inject(HttpClient);
  private base = `${environment.apiBaseUrl}/todos`;

  list(): Observable<Todo[]> {
    return this.http.get<Todo[]>(this.base);
  }
  create(title: string): Observable<Todo> {
    return this.http.post<Todo>(this.base, { title });
  }
  toggle(id: number): Observable<Todo> {
    return this.http.patch<Todo>(`${this.base}/${id}/toggle`, {});
  }
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
