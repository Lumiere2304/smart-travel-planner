import { Routes } from '@angular/router';
import { LoginComponent } from './components/login.component';
import { TripListComponent } from './components/trip-list.component';
import { TripDetailComponent } from './components/trip-detail.component';

export const routes: Routes = [
  { path: '', redirectTo: 'trips', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'trips', component: TripListComponent },
  { path: 'trips/:id', component: TripDetailComponent },
];
