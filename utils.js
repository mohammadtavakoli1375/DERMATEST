/**
 * Utility functions for Dermatest website
 * Includes security and performance helpers
 */

/**
 * Sanitize HTML content to prevent XSS attacks
 * Uses DOMPurify when available, falls back to basic sanitization
 * @param {string} html - HTML string to sanitize
 * @returns {string} - Sanitized HTML string
 */
function sanitizeHTML(html) {
    if (typeof html !== 'string') {
        return '';
    }
    
    // Use DOMPurify if available (loaded from CDN)
    if (typeof DOMPurify !== 'undefined') {
        return DOMPurify.sanitize(html, {
            ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'span', 'div', 'p', 'br', 'img', 'a', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
            ALLOWED_ATTR: ['class', 'style', 'src', 'alt', 'href', 'target', 'loading', 'title', 'id'],
            ALLOW_DATA_ATTR: false,
            FORBID_SCRIPT: true,
            FORBID_TAGS: ['script', 'object', 'embed', 'iframe', 'form', 'input', 'textarea', 'select', 'button'],
            FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur', 'onchange', 'onsubmit']
        });
    }
    
    // Fallback sanitization for when DOMPurify is not available
    let sanitized = html
        .replace(/<script[^>]*>.*?<\/script>/gi, '')
        .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/vbscript:/gi, '')
        .replace(/data:/gi, '')
        .replace(/<iframe[^>]*>.*?<\/iframe>/gi, '')
        .replace(/<object[^>]*>.*?<\/object>/gi, '')
        .replace(/<embed[^>]*>/gi, '')
        .replace(/<form[^>]*>.*?<\/form>/gi, '')
        .replace(/<input[^>]*>/gi, '')
        .replace(/<textarea[^>]*>.*?<\/textarea>/gi, '')
        .replace(/<select[^>]*>.*?<\/select>/gi, '')
        .replace(/<button[^>]*>.*?<\/button>/gi, '');
    
    return sanitized;
}

/**
 * Safe innerHTML setter with sanitization
 * @param {HTMLElement} element - Target element
 * @param {string} html - HTML content to set
 */
function safeSetInnerHTML(element, html) {
    if (!element || typeof html !== 'string') {
        return;
    }
    
    element.innerHTML = sanitizeHTML(html);
}

/**
 * Format price with proper Persian number formatting
 * @param {number} price - Price to format
 * @returns {string} - Formatted price string
 */
function formatPrice(price) {
    if (typeof price !== 'number') {
        return '0';
    }
    
    return price.toLocaleString('fa-IR');
}

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} - Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function to limit function calls
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} - Throttled function
 */
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

/**
 * Validate input to prevent injection attacks
 * @param {string} input - Input to validate
 * @param {string} type - Type of validation (email, phone, text)
 * @returns {boolean} - Whether input is valid
 */
function validateInput(input, type = 'text') {
    if (typeof input !== 'string') {
        return false;
    }
    
    // Remove potentially dangerous characters
    const dangerous = /<script|javascript:|vbscript:|on\w+\s*=/i;
    if (dangerous.test(input)) {
        return false;
    }
    
    switch (type) {
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(input) && input.length <= 254;
        
        case 'phone':
            const phoneRegex = /^[\d\s\-\+\(\)]+$/;
            return phoneRegex.test(input) && input.length <= 20;
        
        case 'text':
            return input.length <= 1000; // Reasonable text limit
        
        case 'number':
            return !isNaN(parseFloat(input)) && isFinite(input);
        
        default:
            return input.length <= 1000;
    }
}

/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {boolean} - Validation result
 */
function validateEmail(email) {
    if (typeof email !== 'string') {
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
}

/**
 * Generate unique ID
 * @returns {string} - Unique identifier
 */
function generateId() {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

/**
 * Safe localStorage operations with error handling
 */
const SafeStorage = {
    set: function(key, value) {
        try {
            if (typeof key !== 'string' || key.length === 0) {
                console.warn('Invalid storage key');
                return false;
            }
            
            const serialized = JSON.stringify(value);
            localStorage.setItem(key, serialized);
            return true;
        } catch (error) {
            if (error.name === 'QuotaExceededError') {
                console.warn('Storage quota exceeded. Clearing old data...');
                // Clear some old data and try again
                this.clearOldData();
                try {
                    localStorage.setItem(key, JSON.stringify(value));
                    return true;
                } catch (retryError) {
                    console.error('Storage still full after cleanup:', retryError);
                    return false;
                }
            } else {
                console.error('Storage error:', error);
                return false;
            }
        }
    },
    
    get: function(key, defaultValue = null) {
        try {
            if (typeof key !== 'string' || key.length === 0) {
                return defaultValue;
            }
            
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Storage retrieval error:', error);
            return defaultValue;
        }
    },
    
    remove: function(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Storage removal error:', error);
            return false;
        }
    },
    
    clearOldData: function() {
        try {
            // Remove items older than 30 days
            const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
            const keysToRemove = [];
            
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.includes('_timestamp')) {
                    const timestamp = parseInt(localStorage.getItem(key));
                    if (timestamp < thirtyDaysAgo) {
                        const dataKey = key.replace('_timestamp', '');
                        keysToRemove.push(key, dataKey);
                    }
                }
            }
            
            keysToRemove.forEach(key => localStorage.removeItem(key));
            console.log(`Cleared ${keysToRemove.length} old storage items`);
        } catch (error) {
            console.error('Error clearing old data:', error);
        }
    }
};

// Export functions for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        sanitizeHTML,
        safeSetInnerHTML,
        formatPrice,
        debounce,
        throttle,
        validateInput,
        validateEmail,
        generateId,
        SafeStorage
    };
}