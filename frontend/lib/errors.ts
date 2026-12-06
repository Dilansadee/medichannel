type ApiError = { message?: string; errors?: Record<string, string> };

/** "newPassword" -> "New password" */
function label(field: string): string {
    const words = field.replace(/([A-Z])/g, " $1").toLowerCase().trim();
    return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Turns the backend error body into readable text: the message, then one line per field. */
export function apiError(data: ApiError, fallback: string): string {
    const lines = Object.entries(data.errors ?? {}).map(([field, msg]) => `• ${label(field)}: ${msg}`);
    return [data.message ?? fallback, ...lines].join("\n");
}
