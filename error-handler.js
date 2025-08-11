// Global Error Handler for Dermatest
class ErrorHandler {
    constructor() {
        this.setupGlobalErrorHandlers();
        this.errorLog = [];
    }

    setupGlobalErrorHandlers() {
        // Handle JavaScript errors
        window.addEventListener('error', (event) => {
            this.logError({
                type: 'JavaScript Error',
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                stack: event.error?.stack,
                timestamp: new Date().toISOString()
            });
        });

        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            this.logError({
                type: 'Unhandled Promise Rejection',
                message: event.reason?.message || event.reason,
                stack: event.reason?.stack,
                timestamp: new Date().toISOString()
            });
        });

        // Handle resource loading errors
        window.addEventListener('error', (event) => {
            if (event.target !== window) {
                const source = event.target.src || event.target.href;
                
                // Skip font loading errors from external sources
                if (source && (source.includes('fonts.googleapis.com') || source.includes('fonts.gstatic.com'))) {
                    return;
                }
                
                this.logError({
                    type: 'Resource Loading Error',
                    element: event.target.tagName,
                    source: source,
                    timestamp: new Date().toISOString()
                });
            }
        }, true);
    }

    logError(errorInfo) {
        // Add to error log
        this.errorLog.push(errorInfo);
        
        // Keep only last 50 errors
        if (this.errorLog.length > 50) {
            this.errorLog.shift();
        }

        // Log to console in development
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            console.error('Error logged:', errorInfo);
        }

        // Store in localStorage for debugging
        try {
            localStorage.setItem('dermatest_errors', JSON.stringify(this.errorLog));
        } catch (e) {
            // Handle localStorage quota exceeded
            console.warn('Could not save error to localStorage:', e);
        }
    }

    // Safe function execution wrapper
    safeExecute(fn, context = null, ...args) {
        try {
            return fn.apply(context, args);
        } catch (error) {
            this.logError({
                type: 'Safe Execute Error',
                message: error.message,
                stack: error.stack,
                functionName: fn.name || 'anonymous',
                timestamp: new Date().toISOString()
            });
            return null;
        }
    }

    // Safe async function execution wrapper
    async safeExecuteAsync(fn, context = null, ...args) {
        try {
            return await fn.apply(context, args);
        } catch (error) {
            this.logError({
                type: 'Safe Execute Async Error',
                message: error.message,
                stack: error.stack,
                functionName: fn.name || 'anonymous',
                timestamp: new Date().toISOString()
            });
            return null;
        }
    }

    // Get error statistics
    getErrorStats() {
        const stats = {
            total: this.errorLog.length,
            byType: {},
            recent: this.errorLog.slice(-10)
        };

        this.errorLog.forEach(error => {
            stats.byType[error.type] = (stats.byType[error.type] || 0) + 1;
        });

        return stats;
    }

    // Clear error log
    clearErrors() {
        this.errorLog = [];
        try {
            localStorage.removeItem('dermatest_errors');
        } catch (e) {
            console.warn('Could not clear errors from localStorage:', e);
        }
    }

    // Show user-friendly error message
    showUserError(message, type = 'error') {
        const errorDiv = document.createElement('div');
        errorDiv.className = `user-error user-error-${type}`;
        errorDiv.innerHTML = `
            <div class="error-content">
                <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
                <span>${sanitizeHTML(message)}</span>
                <button class="error-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Add styles
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#f8d7da' : '#d1ecf1'};
            color: ${type === 'error' ? '#721c24' : '#0c5460'};
            border: 1px solid ${type === 'error' ? '#f5c6cb' : '#bee5eb'};
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            z-index: 10000;
            max-width: 400px;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(errorDiv);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentElement) {
                errorDiv.remove();
            }
        }, 5000);
    }
}

// Create global error handler instance
const errorHandler = new ErrorHandler();

// Add CSS for error messages
const errorStyles = document.createElement('style');
errorStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .user-error {
        animation: slideInRight 0.3s ease;
    }
    
    .error-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .error-close {
        background: none;
        border: none;
        cursor: pointer;
        padding: 5px;
        margin-left: auto;
        opacity: 0.7;
        transition: opacity 0.3s ease;
    }
    
    .error-close:hover {
        opacity: 1;
    }
`;
document.head.appendChild(errorStyles);

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.errorHandler = errorHandler;
}