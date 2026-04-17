import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TripService } from '../services/trip.service';
import { AuthService } from '../services/auth.service';
import { Trip, Destination, Expense, Note, Activity } from '../models/trip.model';

@Component({
  selector: 'app-trip-detail',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <button class="secondary" routerLink="/trips">← Back to Trips</button>

    @if (!trip) {
      <div class="card">
        <p>Loading trip...</p>
      </div>
    } @else {
      <div class="card">
        <h1>{{ trip.title }}</h1>
        <p>{{ trip.description }}</p>
        <p><strong>Dates:</strong> {{ trip.start_date }} → {{ trip.end_date }}</p>
        <p><strong>Budget:</strong> {{ trip.budget }}</p>
        <p><strong>Total expenses:</strong> {{ trip.total_expenses }}</p>
        <p><strong>Remaining:</strong> {{ trip.remaining_budget }}</p>

        @if (trip.is_over_budget) {
          <p class="error">Warning: trip is over budget.</p>
        }

        <h3>Edit Trip</h3>
        <label>Title</label>
        <input [(ngModel)]="trip.title">

        <label>Description</label>
        <textarea [(ngModel)]="trip.description" rows="3"></textarea>

        <label>Budget</label>
        <input [(ngModel)]="trip.budget" type="number">

        <button class="primary" (click)="updateTrip()">Save Trip Changes</button>
      </div>

      <div class="row row-2">
        <div class="card">
          <h2>Add Destination</h2>
          <label>City</label>
          <input [(ngModel)]="destinationForm.city">

          <label>Country</label>
          <input [(ngModel)]="destinationForm.country">

          <label>Arrival Date</label>
          <input [(ngModel)]="destinationForm.arrival_date" type="date">

          <label>Departure Date</label>
          <input [(ngModel)]="destinationForm.departure_date" type="date">

          <label>Notes</label>
          <textarea [(ngModel)]="destinationForm.notes"></textarea>

          <button class="primary" (click)="addDestination()">Add Destination</button>
        </div>

        <div class="card">
          <h2>Add Expense</h2>
          <label>Title</label>
          <input [(ngModel)]="expenseForm.title">

          <label>Amount</label>
          <input [(ngModel)]="expenseForm.amount" type="number">

          <label>Category</label>
          <select [(ngModel)]="expenseForm.category">
            <option value="food">Food</option>
            <option value="transport">Transport</option>
            <option value="hotel">Hotel</option>
            <option value="entertainment">Entertainment</option>
            <option value="other">Other</option>
          </select>

          <label>Expense Date</label>
          <input [(ngModel)]="expenseForm.expense_date" type="date">

          <button class="primary" (click)="addExpense()">Add Expense</button>
        </div>
      </div>

      <div class="card">
        <h2>Add Note</h2>
        <label>Title</label>
        <input [(ngModel)]="noteForm.title">

        <label>Content</label>
        <textarea [(ngModel)]="noteForm.content"></textarea>

        <button class="primary" (click)="addNote()">Add Note</button>
      </div>

      @if (message) { <div class="card"><p class="success">{{ message }}</p></div> }
      @if (errorMessage) { <div class="card"><p class="error">{{ errorMessage }}</p></div> }

      <div class="row row-2">
        <div class="card">
          <h2>Destinations</h2>
          @for (destination of trip.destinations || []; track destination.id) {
            <div class="list-item">
              <h3>{{ destination.city }}, {{ destination.country }}</h3>
              <p>{{ destination.arrival_date }} → {{ destination.departure_date }}</p>
              <p>{{ destination.notes }}</p>

              <div style="margin: 12px 0; padding: 12px; background: #f9fafb; border-radius: 8px;">
                <h4>Add Activity</h4>
                <label>Title</label>
                <input [(ngModel)]="activityForms[destination.id!].title">

                <label>Description</label>
                <textarea [(ngModel)]="activityForms[destination.id!].description"></textarea>

                <label>Date</label>
                <input [(ngModel)]="activityForms[destination.id!].activity_date" type="date">

                <label>Cost</label>
                <input [(ngModel)]="activityForms[destination.id!].cost" type="number">

                <label>Status</label>
                <select [(ngModel)]="activityForms[destination.id!].status">
                  <option value="planned">Planned</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                <button class="primary" (click)="addActivity(destination.id!)">Add Activity</button>
              </div>

              <h4>Activities</h4>
              @for (activity of destination.activities || []; track activity.id) {
                <div style="padding: 8px; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 8px;">
                  <strong>{{ activity.title }}</strong>
                  <p>{{ activity.description }}</p>
                  <p>Date: {{ activity.activity_date }} | Cost: {{ activity.cost }} | Status: {{ activity.status }}</p>
                  <button class="danger" (click)="deleteActivity(activity.id!)">Delete Activity</button>
                </div>
              }

              <button class="danger" (click)="deleteDestination(destination.id!)">Delete Destination</button>
            </div>
          }
        </div>

        <div class="card">
          <h2>Expenses</h2>
          @for (expense of trip.expenses || []; track expense.id) {
            <div class="list-item">
              <strong>{{ expense.title }}</strong>
              <p>{{ expense.category }} | {{ expense.amount }} | {{ expense.expense_date }}</p>
              <button class="danger" (click)="deleteExpense(expense.id!)">Delete Expense</button>
            </div>
          }

          <h2 style="margin-top: 24px;">Notes</h2>
          @for (note of trip.notes || []; track note.id) {
            <div class="list-item">
              <strong>{{ note.title }}</strong>
              <p>{{ note.content }}</p>
              <button class="danger" (click)="deleteNote(note.id!)">Delete Note</button>
            </div>
          }
        </div>
      </div>
    }
  `
})
export class TripDetailComponent implements OnInit {
  trip: Trip | null = null;
  tripId = 0;
  message = '';
  errorMessage = '';

  destinationForm: Destination = {
    trip: 0,
    city: '',
    country: '',
    arrival_date: '',
    departure_date: '',
    notes: ''
  };

  expenseForm: Expense = {
    trip: 0,
    title: '',
    amount: 0,
    category: 'other',
    expense_date: ''
  };

  noteForm: Note = {
    trip: 0,
    title: '',
    content: ''
  };

  activityForms: Record<number, Activity> = {};

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private tripService = inject(TripService);
  private authService = inject(AuthService);

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.tripId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadTrip();
  }

  loadTrip(): void {
    this.tripService.getTrip(this.tripId).subscribe({
      next: (data) => {
        this.trip = data;
        for (const destination of data.destinations || []) {
          this.activityForms[destination.id!] = {
            destination: destination.id!,
            title: '',
            description: '',
            activity_date: '',
            cost: 0,
            status: 'planned'
          };
        }
      },
      error: () => this.errorMessage = 'Could not load trip details.'
    });
  }

  updateTrip(): void {
    if (!this.trip) return;

    this.tripService.updateTrip(this.tripId, {
      title: this.trip.title,
      description: this.trip.description,
      budget: this.trip.budget
    }).subscribe({
      next: () => {
        this.message = 'Trip updated successfully.';
        this.loadTrip();
      },
      error: () => this.errorMessage = 'Could not update trip.'
    });
  }

  addDestination(): void {
    this.tripService.addDestination(this.tripId, { ...this.destinationForm, trip: this.tripId }).subscribe({
      next: () => {
        this.message = 'Destination added successfully.';
        this.destinationForm = {
          trip: 0,
          city: '',
          country: '',
          arrival_date: '',
          departure_date: '',
          notes: ''
        };
        this.loadTrip();
      },
      error: () => this.errorMessage = 'Could not add destination.'
    });
  }

  addExpense(): void {
    this.tripService.addExpense(this.tripId, { ...this.expenseForm, trip: this.tripId }).subscribe({
      next: () => {
        this.message = 'Expense added successfully.';
        this.expenseForm = {
          trip: 0,
          title: '',
          amount: 0,
          category: 'other',
          expense_date: ''
        };
        this.loadTrip();
      },
      error: () => this.errorMessage = 'Could not add expense.'
    });
  }

  addNote(): void {
    this.tripService.addNote(this.tripId, { ...this.noteForm, trip: this.tripId }).subscribe({
      next: () => {
        this.message = 'Note added successfully.';
        this.noteForm = {
          trip: 0,
          title: '',
          content: ''
        };
        this.loadTrip();
      },
      error: () => this.errorMessage = 'Could not add note.'
    });
  }

  addActivity(destinationId: number): void {
    const payload = { ...this.activityForms[destinationId], destination: destinationId };

    this.tripService.addActivity(destinationId, payload).subscribe({
      next: () => {
        this.message = 'Activity added successfully.';
        this.activityForms[destinationId] = {
          destination: destinationId,
          title: '',
          description: '',
          activity_date: '',
          cost: 0,
          status: 'planned'
        };
        this.loadTrip();
      },
      error: () => this.errorMessage = 'Could not add activity.'
    });
  }

  deleteDestination(destinationId: number): void {
    this.tripService.deleteDestination(destinationId).subscribe({
      next: () => {
        this.message = 'Destination deleted successfully.';
        this.loadTrip();
      },
      error: () => this.errorMessage = 'Could not delete destination.'
    });
  }

  deleteExpense(expenseId: number): void {
    this.tripService.deleteExpense(expenseId).subscribe({
      next: () => {
        this.message = 'Expense deleted successfully.';
        this.loadTrip();
      },
      error: () => this.errorMessage = 'Could not delete expense.'
    });
  }

  deleteNote(noteId: number): void {
    this.tripService.deleteNote(noteId).subscribe({
      next: () => {
        this.message = 'Note deleted successfully.';
        this.loadTrip();
      },
      error: () => this.errorMessage = 'Could not delete note.'
    });
  }

  deleteActivity(activityId: number): void {
    this.tripService.deleteActivity(activityId).subscribe({
      next: () => {
        this.message = 'Activity deleted successfully.';
        this.loadTrip();
      },
      error: () => this.errorMessage = 'Could not delete activity.'
    });
  }
}
