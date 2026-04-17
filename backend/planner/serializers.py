from django.contrib.auth import authenticate
from rest_framework import serializers
from .models import Trip, Destination, Activity, Expense, Note


class LoginSerializer(serializers.Serializer):
    """
    Simple serializer-based login validation.
    This helps satisfy the requirement for serializers.Serializer.
    """
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs['username'], password=attrs['password'])
        if not user:
            raise serializers.ValidationError('Invalid username or password.')
        attrs['user'] = user
        return attrs


class BudgetCheckSerializer(serializers.Serializer):
    """
    Another serializers.Serializer example.
    Returns calculated budget information for one trip.
    """
    trip_id = serializers.IntegerField()
    budget = serializers.DecimalField(max_digits=10, decimal_places=2)
    total_expenses = serializers.DecimalField(max_digits=10, decimal_places=2)
    remaining_budget = serializers.DecimalField(max_digits=10, decimal_places=2)
    is_over_budget = serializers.BooleanField()


class ActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Activity
        fields = '__all__'


class DestinationSerializer(serializers.ModelSerializer):
    activities = ActivitySerializer(many=True, read_only=True)

    class Meta:
        model = Destination
        fields = '__all__'


class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expense
        fields = '__all__'


class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Note
        fields = '__all__'


class TripSerializer(serializers.ModelSerializer):
    destinations = DestinationSerializer(many=True, read_only=True)
    expenses = ExpenseSerializer(many=True, read_only=True)
    notes = NoteSerializer(many=True, read_only=True)
    total_expenses = serializers.SerializerMethodField()
    remaining_budget = serializers.SerializerMethodField()
    is_over_budget = serializers.SerializerMethodField()
    owner_username = serializers.CharField(source='owner.username', read_only=True)

    class Meta:
        model = Trip
        fields = [
            'id',
            'title',
            'description',
            'start_date',
            'end_date',
            'budget',
            'owner',
            'owner_username',
            'created_at',
            'destinations',
            'expenses',
            'notes',
            'total_expenses',
            'remaining_budget',
            'is_over_budget',
        ]
        read_only_fields = ['owner', 'created_at']

    def get_total_expenses(self, obj):
        return sum(expense.amount for expense in obj.expenses.all())

    def get_remaining_budget(self, obj):
        total = self.get_total_expenses(obj)
        return obj.budget - total

    def get_is_over_budget(self, obj):
        return self.get_total_expenses(obj) > obj.budget
