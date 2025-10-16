import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TodoService } from './services/todo.service';
import { Todo } from './models/todo';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  template: `
    <main class="container">
      <h1>Todos</h1>
      <form (ngSubmit)="add()" class="add-form">
        <input [(ngModel)]="title" name="title" placeholder="New task..." required />
        <button type="submit">Add</button>
      </form>

      <ul class="list" *ngIf="todos().length; else empty">
        <li *ngFor="let t of todos()" [class.done]="t.completed">
          <label>
            <input type="checkbox" [checked]="t.completed" (change)="toggle(t)" />
            <span>{{ t.title }}</span>
          </label>
          <small>{{ t.createdAt | date : 'short' }}</small>
          <button (click)="remove(t)">✕</button>
        </li>
      </ul>
      <ng-template #empty>
        <p>No todos yet. Add your first one!</p>
      </ng-template>

      <footer class="meta">
        <span>Total: {{ todos().length }}</span>
        <span>Done: {{ doneCount() }}</span>
      </footer>
    </main>
  `,
  styles: [
    `
      .container {
        max-width: 720px;
        margin: 40px auto;
        padding: 0 16px;
      }
      h1 {
        margin-bottom: 16px;
      }
      .add-form {
        display: flex;
        gap: 8px;
      }
      .add-form input {
        flex: 1;
        padding: 8px;
      }
      .list {
        list-style: none;
        padding: 0;
        margin: 16px 0;
      }
      .list li {
        display: grid;
        grid-template-columns: 1fr auto auto;
        align-items: center;
        gap: 8px;
        padding: 8px;
        border-bottom: 1px solid #eee;
      }
      .list li.done span {
        text-decoration: line-through;
        opacity: 0.7;
      }
      .list small {
        opacity: 0.6;
      }
      .list button {
        border: none;
        background: transparent;
        cursor: pointer;
        font-size: 16px;
      }
      footer.meta {
        display: flex;
        gap: 16px;
        opacity: 0.75;
      }
    `,
  ],
})
export class AppComponent {
  private api = inject(TodoService);
  todos = signal<Todo[]>([]);
  title = '';

  doneCount = computed(() => this.todos().filter((t) => t.completed).length);

  constructor() {
    this.refresh();
  }

  refresh() {
    this.api.list().subscribe((items) => this.todos.set(items));
  }

  add() {
    const title = this.title.trim();
    if (!title) return;
    this.api.create(title).subscribe((item) => {
      this.todos.update((list) => [item, ...list]);
      this.title = '';
    });
  }

  toggle(t: Todo) {
    this.api.toggle(t.id).subscribe((updated) => {
      this.todos.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
    });
  }

  remove(t: Todo) {
    this.api.delete(t.id).subscribe(() => {
      this.todos.update((list) => list.filter((x) => x.id !== t.id));
    });
  }
}
