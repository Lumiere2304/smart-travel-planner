import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="card" style="max-width: 500px; margin: 0 auto;">
      <h2>Login</h2>
      <p>Use your Django username and password.</p>

      <label>Username</label>
      <input [(ngModel)]="username" placeholder="Enter username">

      <label>Password</label>
      <input [(ngModel)]="password" type="password" placeholder="Enter password">

      <button class="primary" (click)="login()">Login</button>

      @if (errorMessage) {
        <p class="error">{{ errorMessage }}</p>
      }
    </div>
  `
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';

  private authService = inject(AuthService);
  private router = inject(Router);

  login(): void {
    this.errorMessage = '';

    this.authService.login(this.username, this.password).subscribe({
      next: () => this.router.navigate(['/trips']),
      error: (error) => {
        this.errorMessage = error?.error?.non_field_errors?.[0]
          || error?.error?.detail
          || error?.error?.error
          || 'Login failed.';
      }
    });
  }
}
