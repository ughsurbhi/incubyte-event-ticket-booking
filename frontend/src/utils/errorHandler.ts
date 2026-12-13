interface ApiError {
  response?: {
    data?: {
      message?: unknown;
    };
  };
}

export const getErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  if (typeof error === 'object' && error !== null) {
    const apiError = error as ApiError;
    const message = apiError.response?.data?.message;

    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }

  return fallback;
};