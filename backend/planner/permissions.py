from rest_framework.permissions import BasePermission


class IsOwnerOrReadOnly(BasePermission):
    """
    Only the owner of the trip can change it.
    Safe methods are readable for authenticated users.
    """
    def has_object_permission(self, request, view, obj):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True

        if hasattr(obj, 'owner'):
            return obj.owner == request.user
        if hasattr(obj, 'trip'):
            return obj.trip.owner == request.user
        if hasattr(obj, 'destination'):
            return obj.destination.trip.owner == request.user
        return False
