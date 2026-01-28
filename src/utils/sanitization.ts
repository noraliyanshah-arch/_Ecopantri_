/**
 * Sanitizes a string by removing potential XSS characters and trimming whitespace.
 */
export const sanitizeString = (str: string): string => {
    if (!str) return '';
    return str
        .trim()
        .replace(/[<>]/g, '') // Basic tag removal
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
};

/**
 * Sanitizes an object by applying sanitizeString to all string properties.
 */
export const sanitizeObject = <T extends Record<string, any>>(obj: T): T => {
    const sanitized = { ...obj };
    for (const key in sanitized) {
        if (typeof sanitized[key] === 'string') {
            sanitized[key] = sanitizeString(sanitized[key]) as any;
        } else if (typeof sanitized[key] === 'object' && sanitized[key] !== null && !Array.isArray(sanitized[key])) {
            sanitized[key] = sanitizeObject(sanitized[key]);
        }
    }
    return sanitized;
};

/**
 * Validates if a string is a valid email.
 */
export const isValidEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

/**
 * Validates if a string is a valid phone number (Malaysian format).
 */
export const isValidPhone = (phone: string): boolean => {
    const re = /^(\+?6?0)[0-9]{8,10}$/;
    return re.test(phone.replace(/\s/g, ''));
};
