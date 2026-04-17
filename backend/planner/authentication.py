from rest_framework_simplejwt.authentication import JWTAuthentication

class SimpleJWTWithBlacklistSupport(JWTAuthentication):
    """
    Custom auth class kept simple for the project.
    It exists mainly to keep settings.py clean and extensible.
    """
    pass
