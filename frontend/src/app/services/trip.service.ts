import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Trip, Destination, Expense, Note, Activity } from '../models/trip.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TripService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(`${this.apiUrl}/trips/`);
  }

  getTrip(id: number): Observable<Trip> {
    return this.http.get<Trip>(`${this.apiUrl}/trips/${id}/`);
  }

  createTrip(payload: Trip): Observable<Trip> {
    return this.http.post<Trip>(`${this.apiUrl}/trips/`, payload);
  }

  updateTrip(id: number, payload: Partial<Trip>): Observable<Trip> {
    return this.http.put<Trip>(`${this.apiUrl}/trips/${id}/`, payload);
  }

  deleteTrip(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/trips/${id}/`);
  }

  addDestination(tripId: number, payload: Destination): Observable<Destination> {
    return this.http.post<Destination>(`${this.apiUrl}/trips/${tripId}/destinations/`, payload);
  }

  deleteDestination(destinationId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/destinations/${destinationId}/`);
  }

  addExpense(tripId: number, payload: Expense): Observable<Expense> {
    return this.http.post<Expense>(`${this.apiUrl}/trips/${tripId}/expenses/`, payload);
  }

  deleteExpense(expenseId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/expenses/${expenseId}/`);
  }

  addNote(tripId: number, payload: Note): Observable<Note> {
    return this.http.post<Note>(`${this.apiUrl}/trips/${tripId}/notes/`, payload);
  }

  deleteNote(noteId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/notes/${noteId}/`);
  }

  addActivity(destinationId: number, payload: Activity): Observable<Activity> {
    return this.http.post<Activity>(`${this.apiUrl}/destinations/${destinationId}/activities/`, payload);
  }

  deleteActivity(activityId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/activities/${activityId}/`);
  }
}
