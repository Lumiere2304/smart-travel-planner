from django.urls import path
from .views import (
    login_view,
    logout_view,
    me_view,
    TripListCreateAPIView,
    TripDetailAPIView,
    DestinationListCreateAPIView,
    DestinationDetailAPIView,
    ActivityListCreateAPIView,
    ActivityDetailAPIView,
    ExpenseListCreateAPIView,
    ExpenseDetailAPIView,
    NoteListCreateAPIView,
    NoteDetailAPIView,
    TripBudgetSummaryAPIView,
)

urlpatterns = [
    path('login/', login_view, name='login'),
    path('logout/', logout_view, name='logout'),
    path('me/', me_view, name='me'),

    path('trips/', TripListCreateAPIView.as_view(), name='trip-list-create'),
    path('trips/<int:pk>/', TripDetailAPIView.as_view(), name='trip-detail'),

    path('trips/<int:trip_id>/destinations/', DestinationListCreateAPIView.as_view(), name='destination-list-create'),
    path('destinations/<int:pk>/', DestinationDetailAPIView.as_view(), name='destination-detail'),

    path('destinations/<int:destination_id>/activities/', ActivityListCreateAPIView.as_view(), name='activity-list-create'),
    path('activities/<int:pk>/', ActivityDetailAPIView.as_view(), name='activity-detail'),

    path('trips/<int:trip_id>/expenses/', ExpenseListCreateAPIView.as_view(), name='expense-list-create'),
    path('expenses/<int:pk>/', ExpenseDetailAPIView.as_view(), name='expense-detail'),

    path('trips/<int:trip_id>/notes/', NoteListCreateAPIView.as_view(), name='note-list-create'),
    path('notes/<int:pk>/', NoteDetailAPIView.as_view(), name='note-detail'),

    path('trips/<int:trip_id>/budget-summary/', TripBudgetSummaryAPIView.as_view(), name='trip-budget-summary'),
]
