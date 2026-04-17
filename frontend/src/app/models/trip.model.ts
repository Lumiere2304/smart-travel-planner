export interface Activity {
  id?: number;
  destination: number;
  title: string;
  description: string;
  activity_date: string;
  cost: number;
  status: 'planned' | 'completed' | 'cancelled';
}

export interface Destination {
  id?: number;
  trip: number;
  city: string;
  country: string;
  arrival_date: string;
  departure_date: string;
  notes: string;
  activities?: Activity[];
}

export interface Expense {
  id?: number;
  trip: number;
  title: string;
  amount: number;
  category: 'food' | 'transport' | 'hotel' | 'entertainment' | 'other';
  expense_date: string;
}

export interface Note {
  id?: number;
  trip: number;
  title: string;
  content: string;
  created_at?: string;
}

export interface Trip {
  id?: number;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  budget: number;
  owner?: number;
  owner_username?: string;
  created_at?: string;
  destinations?: Destination[];
  expenses?: Expense[];
  notes?: Note[];
  total_expenses?: number;
  remaining_budget?: number;
  is_over_budget?: boolean;
}

export interface LoginResponse {
  message: string;
  access: string;
  refresh: string;
  user: {
    id: number;
    username: string;
  };
}
