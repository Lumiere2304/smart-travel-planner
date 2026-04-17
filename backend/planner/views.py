from django.db.models import Sum
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Trip, Destination, Activity, Expense, Note
from .permissions import IsOwnerOrReadOnly
from .serializers import (
    LoginSerializer,
    BudgetCheckSerializer,
    TripSerializer,
    DestinationSerializer,
    ActivitySerializer,
    ExpenseSerializer,
    NoteSerializer,
)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """Authenticate user and return JWT tokens."""
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    user = serializer.validated_data['user']
    refresh = RefreshToken.for_user(user)

    return Response({
        'message': 'Login successful.',
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': {
            'id': user.id,
            'username': user.username,
        }
    })


@api_view(['POST'])
def logout_view(request):
    """
    Logout by blacklisting the refresh token.
    Frontend should send:
    {
      "refresh": "<refresh_token_here>"
    }
    """
    refresh_token = request.data.get('refresh')
    if not refresh_token:
        return Response(
            {'error': 'Refresh token is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        token = RefreshToken(refresh_token)
        token.blacklist()
        return Response({'message': 'Logout successful.'})
    except Exception:
        return Response(
            {'error': 'Invalid refresh token.'},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['GET'])
def me_view(request):
    """Return current authenticated user."""
    return Response({
        'id': request.user.id,
        'username': request.user.username,
    })


class TripListCreateAPIView(APIView):
    """List all trips of current user or create a new trip."""
    def get(self, request):
        trips = Trip.objects.filter(owner=request.user).order_by('-created_at')
        serializer = TripSerializer(trips, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = TripSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(owner=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TripDetailAPIView(APIView):
    permission_classes = [IsOwnerOrReadOnly]

    def get_object(self, pk, user):
        try:
            return Trip.objects.get(pk=pk, owner=user)
        except Trip.DoesNotExist:
            return None

    def get(self, request, pk):
        trip = self.get_object(pk, request.user)
        if not trip:
            return Response({'error': 'Trip not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = TripSerializer(trip)
        return Response(serializer.data)

    def put(self, request, pk):
        trip = self.get_object(pk, request.user)
        if not trip:
            return Response({'error': 'Trip not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = TripSerializer(trip, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save(owner=request.user)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        trip = self.get_object(pk, request.user)
        if not trip:
            return Response({'error': 'Trip not found.'}, status=status.HTTP_404_NOT_FOUND)
        trip.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class DestinationListCreateAPIView(APIView):
    def get_trip(self, trip_id, user):
        try:
            return Trip.objects.get(id=trip_id, owner=user)
        except Trip.DoesNotExist:
            return None

    def get(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        if not trip:
            return Response({'error': 'Trip not found.'}, status=status.HTTP_404_NOT_FOUND)
        destinations = trip.destinations.all()
        serializer = DestinationSerializer(destinations, many=True)
        return Response(serializer.data)

    def post(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        if not trip:
            return Response({'error': 'Trip not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = DestinationSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DestinationDetailAPIView(APIView):
    def get_object(self, pk, user):
        try:
            return Destination.objects.get(pk=pk, trip__owner=user)
        except Destination.DoesNotExist:
            return None

    def get(self, request, pk):
        destination = self.get_object(pk, request.user)
        if not destination:
            return Response({'error': 'Destination not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = DestinationSerializer(destination)
        return Response(serializer.data)

    def put(self, request, pk):
        destination = self.get_object(pk, request.user)
        if not destination:
            return Response({'error': 'Destination not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = DestinationSerializer(destination, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save(trip=destination.trip)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        destination = self.get_object(pk, request.user)
        if not destination:
            return Response({'error': 'Destination not found.'}, status=status.HTTP_404_NOT_FOUND)
        destination.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ActivityListCreateAPIView(APIView):
    def get_destination(self, destination_id, user):
        try:
            return Destination.objects.get(id=destination_id, trip__owner=user)
        except Destination.DoesNotExist:
            return None

    def get(self, request, destination_id):
        destination = self.get_destination(destination_id, request.user)
        if not destination:
            return Response({'error': 'Destination not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ActivitySerializer(destination.activities.all(), many=True)
        return Response(serializer.data)

    def post(self, request, destination_id):
        destination = self.get_destination(destination_id, request.user)
        if not destination:
            return Response({'error': 'Destination not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ActivitySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(destination=destination)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ActivityDetailAPIView(APIView):
    def get_object(self, pk, user):
        try:
            return Activity.objects.get(pk=pk, destination__trip__owner=user)
        except Activity.DoesNotExist:
            return None

    def put(self, request, pk):
        activity = self.get_object(pk, request.user)
        if not activity:
            return Response({'error': 'Activity not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ActivitySerializer(activity, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save(destination=activity.destination)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        activity = self.get_object(pk, request.user)
        if not activity:
            return Response({'error': 'Activity not found.'}, status=status.HTTP_404_NOT_FOUND)
        activity.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ExpenseListCreateAPIView(APIView):
    def get_trip(self, trip_id, user):
        try:
            return Trip.objects.get(id=trip_id, owner=user)
        except Trip.DoesNotExist:
            return None

    def get(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        if not trip:
            return Response({'error': 'Trip not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ExpenseSerializer(trip.expenses.all(), many=True)
        return Response(serializer.data)

    def post(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        if not trip:
            return Response({'error': 'Trip not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ExpenseSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ExpenseDetailAPIView(APIView):
    def get_object(self, pk, user):
        try:
            return Expense.objects.get(pk=pk, trip__owner=user)
        except Expense.DoesNotExist:
            return None

    def put(self, request, pk):
        expense = self.get_object(pk, request.user)
        if not expense:
            return Response({'error': 'Expense not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ExpenseSerializer(expense, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save(trip=expense.trip)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        expense = self.get_object(pk, request.user)
        if not expense:
            return Response({'error': 'Expense not found.'}, status=status.HTTP_404_NOT_FOUND)
        expense.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class NoteListCreateAPIView(APIView):
    def get_trip(self, trip_id, user):
        try:
            return Trip.objects.get(id=trip_id, owner=user)
        except Trip.DoesNotExist:
            return None

    def get(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        if not trip:
            return Response({'error': 'Trip not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = NoteSerializer(trip.notes.all(), many=True)
        return Response(serializer.data)

    def post(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        if not trip:
            return Response({'error': 'Trip not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = NoteSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(trip=trip)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class NoteDetailAPIView(APIView):
    def get_object(self, pk, user):
        try:
            return Note.objects.get(pk=pk, trip__owner=user)
        except Note.DoesNotExist:
            return None

    def delete(self, request, pk):
        note = self.get_object(pk, request.user)
        if not note:
            return Response({'error': 'Note not found.'}, status=status.HTTP_404_NOT_FOUND)
        note.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TripBudgetSummaryAPIView(APIView):
    """Helpful extra endpoint for the demo."""
    def get(self, request, trip_id):
        try:
            trip = Trip.objects.get(id=trip_id, owner=request.user)
        except Trip.DoesNotExist:
            return Response({'error': 'Trip not found.'}, status=status.HTTP_404_NOT_FOUND)

        total_expenses = trip.expenses.aggregate(total=Sum('amount'))['total'] or 0
        remaining_budget = trip.budget - total_expenses

        serializer = BudgetCheckSerializer({
            'trip_id': trip.id,
            'budget': trip.budget,
            'total_expenses': total_expenses,
            'remaining_budget': remaining_budget,
            'is_over_budget': total_expenses > trip.budget,
        })
        return Response(serializer.data)
