/**
 * Utility to extract a user-friendly error message from a backend error response.
 * Handles strings, nested objects, and arrays commonly returned by Django Rest Framework.
 * 
 * @param {any} errorData - The data object from Axios error response (err?.response?.data)
 * @param {string} defaultMessage - The message to return if no specific error is found
 * @returns {string} - A human-readable error message
 */
export const getErrorMessage = (errorData, defaultMessage = "Something went wrong!") => {
    if (!errorData) return defaultMessage;

    // If it's already a string, return it
    if (typeof errorData === 'string') return errorData;

    // If it's an array, extract the first error string
    if (Array.isArray(errorData)) {
        for (const item of errorData) {
            if (item) {
                const result = getErrorMessage(item);
                if (result && typeof result === 'string') return result;
            }
        }
    }

    // If it's an object, check common keys or recurse
    if (typeof errorData === 'object') {
        // Priority keys for generic errors
        if (errorData.message && typeof errorData.message === 'string') return errorData.message;
        if (errorData.error && typeof errorData.error === 'string') return errorData.error;
        if (errorData.detail && typeof errorData.detail === 'string') return errorData.detail;
        if (errorData.non_field_errors) return getErrorMessage(errorData.non_field_errors);

        // If it's a field-specific error object (like { "email": ["This field is required."] })
        // Return the first error string found in any field
        for (const key in errorData) {
            if (Object.prototype.hasOwnProperty.call(errorData, key)) {
                const val = errorData[key];
                const result = getErrorMessage(val);
                if (result && typeof result === 'string') return result;
            }
        }
    }

    return defaultMessage;
};

/**
 * Utility for safely rendering unknown values inside JSX text nodes.
 * Always returns a primitive render-safe string/number.
 *
 * @param {any} value - any API value
 * @param {string} fallback - default text when value is empty or invalid
 * @returns {string|number}
 */
export const toDisplayText = (value, fallback = "N/A") => {
    if (value === null || value === undefined || value === "") return fallback;
    if (typeof value === "string" || typeof value === "number") return value;
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (Array.isArray(value)) {
        const flattened = value
            .map((item) => toDisplayText(item, ""))
            .filter((item) => item !== "")
            .join(", ");
        return flattened || fallback;
    }
    if (typeof value === "object") {
        return getErrorMessage(value, fallback);
    }
    return fallback;
};
