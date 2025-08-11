// Font Loading Management for Dermatest

class FontLoader {
    constructor() {
        this.fontsLoaded = false;
        this.init();
    }

    init() {
        // Add loading class to document
        document.documentElement.classList.add('fonts-loading');
        
        // Check if fonts are already loaded
        if (document.fonts && document.fonts.ready) {
            this.handleFontLoad();
        } else {
            // Fallback for older browsers
            this.fallbackFontLoad();
        }
    }

    async handleFontLoad() {
        try {
            await document.fonts.ready;
            this.onFontsLoaded();
        } catch (error) {
            console.warn('Font loading failed:', error);
            this.onFontsFailed();
        }
    }

    fallbackFontLoad() {
        // Simple timeout fallback
        setTimeout(() => {
            this.onFontsLoaded();
        }, 3000);
    }

    onFontsLoaded() {
        this.fontsLoaded = true;
        document.documentElement.classList.remove('fonts-loading');
        document.documentElement.classList.add('fonts-loaded');
        
        // Dispatch custom event
        window.dispatchEvent(new CustomEvent('fontsloaded'));
    }

    onFontsFailed() {
        document.documentElement.classList.remove('fonts-loading');
        document.documentElement.classList.add('fonts-failed');
        
        // Apply fallback font class to body
        document.body.classList.add('font-fallback');
        
        // Dispatch custom event
        window.dispatchEvent(new CustomEvent('fontsfailed'));
    }

    // Method to check if specific font is loaded
    isFontLoaded(fontFamily, text = 'BESbswy') {
        if (!document.fonts || !document.fonts.check) {
            return true; // Assume loaded for older browsers
        }
        
        try {
            return document.fonts.check(`12px "${fontFamily}"`, text);
        } catch (error) {
            return true;
        }
    }
}

// Initialize font loader when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.fontLoader = new FontLoader();
    });
} else {
    window.fontLoader = new FontLoader();
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FontLoader;
}