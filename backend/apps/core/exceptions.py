
from rest_framework.views import exception_handler
from rest_framework.exceptions import ValidationError


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    # Biarkan error yang tidak ditangani DRF
    # diteruskan ke mekanisme error Django.
    if response is None:
        return None

    if isinstance(exc, ValidationError):
        message = "Validation failed."
        errors = response.data

    else:
        detail = response.data.get('detail')

        message = (
            str(detail)
            if detail is not None
            else "Request failed."
        )

        errors = None

    response.data = {
        'success': False,
        'message': message,
        'errors': errors,
        'status_code': response.status_code,
    }

    return response