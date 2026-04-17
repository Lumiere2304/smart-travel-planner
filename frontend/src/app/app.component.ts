import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <nav>
      <div class="container nav-inner">
        <div>
          <a routerLink="/trips"><strong>Smart Travel Planner</strong></a>
        </div>

        <div>
          <a routerLink="/trips">Trips</a>
          @if (!authService.isLoggedIn()) {
            <a routerLink="/login">Login</a>
          } @else {
            <span style="margin-right: 12px;">Hello, {{ authService.getUsername() }}</span>
            <button class="secondary" (click)="logout()">Logout</button>
          }
        </div>
      </div>
    </nav>

    <div class="container">
      <router-outlet></router-outlet>
    </div>
  `
})
export class AppComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  logout(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        this.authService.clearSession();
        this.router.navigate(['/login']);
      }
    });
  }
}
