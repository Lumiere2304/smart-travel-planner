import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TripService } from '../services/trip.service';
import { AuthService } from '../services/auth.service';
import { Trip } from '../models/trip.model';

@Component({
  selector: 'app-trip-list',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    @if (!authService.isLoggedIn()) {
      <div class="card">
        <h2>You need to log in first</h2>
        <p>This page uses protected API requests, so login is required.</p>
        <button class="primary" routerLink="/login">Go to Login</button>
      </div>
    } @else {
      <div class="card">
        <h1>My Trips</h1>
        <p>Create and manage your travel plans.</p>
      </div>

      <div class="card">
        <h2>Create New Trip</h2>

        <div class="row row-2">
          <div>
            <label>Title</label>
            <input [(ngModel)]="tripForm.title" placeholder="Summer in Italy">

            <label>Description</label>
            <textarea [(ngModel)]="tripForm.description" rows="4"></textarea>

            <label>Budget</label>
            <input [(ngModel)]="tripForm.budget" type="number">
          </div>

          <div>
            <label>Start Date</label>
            <input [(ngModel)]="tripForm.start_date" type="date">

            <label>End Date</label>
            <input [(ngModel)]="tripForm.end_date" type="date">
          </div>
        </div>

        <button class="primary" (click)="createTrip()">Create Trip</button>

        @if (message) { <p class="success">{{ message }}</p> }
        @if (errorMessage) { <p class="error">{{ errorMessage }}</p> }
      </div>

      <div class="card">
        <h2>Trip List</h2>

        @if (trips.length === 0) {
          <p>No trips yet. Create your first trip above.</p>
        }

        @for (trip of trips; track trip.id) {
          <div class="list-item">
            <h3>{{ trip.title }}</h3>
            <p>{{ trip.description }}</p>
            <p><span class="badge">{{ trip.start_date }} → {{ trip.end_date }}</span></p>
            <p>Budget: {{ trip.budget }} | Spent: {{ trip.total_expenses || 0 }}</p>

            <button class="primary" [routerLink]="['/trips', trip.id]">Open</button>
            <button class="danger" (click)="deleteTrip(trip.id!)">Delete</button>
          </div>
        }
      </div>
    }
  `
})
export class TripListComponent implements OnInit {
  trips: Trip[] = [];
  message = '';
  errorMessage = '';

  tripForm: Trip = {
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    budget: 0
  };

  authService = inject(AuthService);
  private tripService = inject(TripService);
  private router = inject(Router);

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadTrips();
  }

  loadTrips(): void {
    this.tripService.getTrips().subscribe({
      next: (data) => { this.trips = data; },
      error: () => { this.errorMessage = 'Could not load trips.'; }
    });
  }

  createTrip(): void {
    this.message = '';
    this.errorMessage = '';

    this.tripService.createTrip(this.tripForm).subscribe({
      next: () => {
        this.message = 'Trip created successfully.';
        this.tripForm = {
          title: '',
          description: '',
          start_date: '',
          end_date: '',
          budget: 0
        };
        this.loadTrips();
      },
      error: (error) => {
        this.errorMessage = JSON.stringify(error.error);
      }
    });
  }

  deleteTrip(id: number): void {
    this.tripService.deleteTrip(id).subscribe({
      next: () => {
        this.message = 'Trip deleted successfully.';
        this.loadTrips();
      },
      error: () => {
        this.errorMessage = 'Could not delete trip.';
      }
    });
  }
}
