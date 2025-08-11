/**
 * Accessibility Enhancement Module for Dermatest
 * Provides keyboard navigation, ARIA labels, and screen reader support
 */

class AccessibilityManager {
    constructor() {
        this.focusableElements = [
            'a[href]',
            'button:not([disabled])',
            'input:not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            '[tabindex]:not([tabindex="-1"])'
        ].join(', ');
        
        this.init();
    }

    init() {
        this.enhanceKeyboardNavigation();
        this.addAriaLabels();
        this.setupFocusManagement();
        this.enhanceFormAccessibility();
        this.setupSkipLinks();
        this.announcePageChanges();
    }

    /**
     * Enhance keyboard navigation throughout the site
     */
    enhanceKeyboardNavigation() {
        // Add keyboard support for custom elements
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'Escape':
                    this.handleEscapeKey(e);
                    break;
                case 'Tab':
                    this.handleTabKey(e);
                    break;
                case 'Enter':
                case ' ':
                    this.handleActivationKeys(e);
                    break;
                case 'ArrowUp':
                case 'ArrowDown':
                case 'ArrowLeft':
                case 'ArrowRight':
                    this.handleArrowKeys(e);
                    break;
            }
        });

        // Add visible focus indicators
        this.addFocusIndicators();
    }

    /**
     * Handle Escape key for closing modals, dropdowns, etc.
     */
    handleEscapeKey(e) {
        // Close any open modals
        const openModal = document.querySelector('.modal.active, .popup.active');
        if (openModal) {
            openModal.classList.remove('active');
            e.preventDefault();
        }

        // Close dropdowns
        const openDropdown = document.querySelector('.dropdown.open');
        if (openDropdown) {
            openDropdown.classList.remove('open');
            e.preventDefault();
        }

        // Close mobile menu
        const mobileMenu = document.querySelector('.mobile-menu.active');
        if (mobileMenu) {
            mobileMenu.classList.remove('active');
            e.preventDefault();
        }
    }

    /**
     * Handle Tab key for proper focus management
     */
    handleTabKey(e) {
        const focusableElements = document.querySelectorAll(this.focusableElements);
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        // Trap focus within modals
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            const modalFocusable = activeModal.querySelectorAll(this.focusableElements);
            const firstModalElement = modalFocusable[0];
            const lastModalElement = modalFocusable[modalFocusable.length - 1];

            if (e.shiftKey) {
                if (document.activeElement === firstModalElement) {
                    lastModalElement.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastModalElement) {
                    firstModalElement.focus();
                    e.preventDefault();
                }
            }
        }
    }

    /**
     * Handle Enter and Space keys for activation
     */
    handleActivationKeys(e) {
        const target = e.target;
        
        // Handle custom clickable elements
        if (target.hasAttribute('role') && 
            (target.getAttribute('role') === 'button' || target.getAttribute('role') === 'link')) {
            target.click();
            e.preventDefault();
        }

        // Handle product cards
        if (target.classList.contains('product-card') || target.closest('.product-card')) {
            const productCard = target.closest('.product-card') || target;
            const link = productCard.querySelector('a');
            if (link) {
                link.click();
                e.preventDefault();
            }
        }
    }

    /**
     * Handle arrow keys for navigation
     */
    handleArrowKeys(e) {
        const target = e.target;
        
        // Handle product grid navigation
        if (target.closest('.products-grid')) {
            this.navigateProductGrid(e);
        }

        // Handle menu navigation
        if (target.closest('.nav, .admin-nav')) {
            this.navigateMenu(e);
        }
    }

    /**
     * Navigate product grid with arrow keys
     */
    navigateProductGrid(e) {
        const products = Array.from(document.querySelectorAll('.product-card'));
        const currentIndex = products.indexOf(e.target.closest('.product-card'));
        
        if (currentIndex === -1) return;

        let nextIndex;
        const gridColumns = this.getGridColumns();

        switch(e.key) {
            case 'ArrowRight':
                nextIndex = currentIndex - 1; // RTL layout
                break;
            case 'ArrowLeft':
                nextIndex = currentIndex + 1; // RTL layout
                break;
            case 'ArrowUp':
                nextIndex = currentIndex - gridColumns;
                break;
            case 'ArrowDown':
                nextIndex = currentIndex + gridColumns;
                break;
        }

        if (nextIndex >= 0 && nextIndex < products.length) {
            products[nextIndex].focus();
            e.preventDefault();
        }
    }

    /**
     * Navigate menu with arrow keys
     */
    navigateMenu(e) {
        const menuItems = Array.from(e.target.closest('.nav, .admin-nav').querySelectorAll('a'));
        const currentIndex = menuItems.indexOf(e.target);
        
        if (currentIndex === -1) return;

        let nextIndex;
        switch(e.key) {
            case 'ArrowUp':
                nextIndex = currentIndex - 1;
                break;
            case 'ArrowDown':
                nextIndex = currentIndex + 1;
                break;
        }

        if (nextIndex >= 0 && nextIndex < menuItems.length) {
            menuItems[nextIndex].focus();
            e.preventDefault();
        }
    }

    /**
     * Get number of columns in product grid
     */
    getGridColumns() {
        const grid = document.querySelector('.products-grid');
        if (!grid) return 3;
        
        const computedStyle = window.getComputedStyle(grid);
        const gridTemplateColumns = computedStyle.gridTemplateColumns;
        return gridTemplateColumns.split(' ').length;
    }

    /**
     * Add comprehensive ARIA labels
     */
    addAriaLabels() {
        // Navigation
        const nav = document.querySelector('.nav');
        if (nav) {
            nav.setAttribute('role', 'navigation');
            nav.setAttribute('aria-label', 'منوی اصلی');
        }

        // Search
        const searchInput = document.querySelector('input[type="search"], .search-input');
        if (searchInput) {
            searchInput.setAttribute('aria-label', 'جستجو در محصولات');
            searchInput.setAttribute('role', 'searchbox');
        }

        // Product cards
        document.querySelectorAll('.product-card').forEach((card, index) => {
            card.setAttribute('role', 'article');
            card.setAttribute('tabindex', '0');
            
            const productName = card.querySelector('.product-name, h3');
            if (productName) {
                card.setAttribute('aria-labelledby', `product-name-${index}`);
                productName.id = `product-name-${index}`;
            }
        });

        // Buttons
        document.querySelectorAll('button').forEach(button => {
            if (!button.getAttribute('aria-label') && !button.textContent.trim()) {
                const icon = button.querySelector('i');
                if (icon) {
                    const iconClass = icon.className;
                    let label = 'دکمه';
                    
                    if (iconClass.includes('cart')) label = 'افزودن به سبد خرید';
                    else if (iconClass.includes('heart')) label = 'افزودن به علاقه‌مندی‌ها';
                    else if (iconClass.includes('compare')) label = 'افزودن به مقایسه';
                    else if (iconClass.includes('search')) label = 'جستجو';
                    else if (iconClass.includes('menu')) label = 'منو';
                    
                    button.setAttribute('aria-label', label);
                }
            }
        });

        // Form labels
        document.querySelectorAll('input, select, textarea').forEach(input => {
            if (!input.getAttribute('aria-label') && !input.getAttribute('aria-labelledby')) {
                const label = input.closest('.form-group')?.querySelector('label');
                if (label) {
                    const labelId = `label-${Math.random().toString(36).substr(2, 9)}`;
                    label.id = labelId;
                    input.setAttribute('aria-labelledby', labelId);
                }
            }
        });

        // Price information
        document.querySelectorAll('.price').forEach(price => {
            price.setAttribute('aria-label', `قیمت: ${price.textContent} تومان`);
        });

        // Rating
        document.querySelectorAll('.rating').forEach(rating => {
            const stars = rating.querySelectorAll('.star.filled').length;
            rating.setAttribute('aria-label', `امتیاز: ${stars} از 5 ستاره`);
        });
    }

    /**
     * Setup focus management
     */
    setupFocusManagement() {
        // Focus management for modals
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-modal]')) {
                const modalId = e.target.getAttribute('data-modal');
                const modal = document.getElementById(modalId);
                if (modal) {
                    setTimeout(() => {
                        const firstFocusable = modal.querySelector(this.focusableElements);
                        if (firstFocusable) firstFocusable.focus();
                    }, 100);
                }
            }
        });

        // Return focus when modal closes
        document.addEventListener('click', (e) => {
            if (e.target.matches('.modal-close, .modal-backdrop')) {
                const modal = e.target.closest('.modal');
                if (modal) {
                    const trigger = document.querySelector(`[data-modal="${modal.id}"]`);
                    if (trigger) trigger.focus();
                }
            }
        });
    }

    /**
     * Add visible focus indicators
     */
    addFocusIndicators() {
        const style = document.createElement('style');
        style.textContent = `
            /* Enhanced focus indicators */
            *:focus {
                outline: 2px solid var(--primary-color, #70020F) !important;
                outline-offset: 2px !important;
                box-shadow: 0 0 0 4px rgba(112, 2, 15, 0.2) !important;
            }
            
            /* Skip to content link */
            .skip-link {
                position: absolute;
                top: -40px;
                left: 6px;
                background: var(--primary-color, #70020F);
                color: white;
                padding: 8px;
                text-decoration: none;
                border-radius: 4px;
                z-index: 10000;
                transition: top 0.3s;
            }
            
            .skip-link:focus {
                top: 6px;
            }
            
            /* High contrast mode support */
            @media (prefers-contrast: high) {
                *:focus {
                    outline: 3px solid currentColor !important;
                    outline-offset: 3px !important;
                }
            }
            
            /* Reduced motion support */
            @media (prefers-reduced-motion: reduce) {
                * {
                    animation-duration: 0.01ms !important;
                    animation-iteration-count: 1 !important;
                    transition-duration: 0.01ms !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Enhance form accessibility
     */
    enhanceFormAccessibility() {
        document.querySelectorAll('form').forEach(form => {
            form.setAttribute('novalidate', 'true'); // Use custom validation
            
            // Add live region for form errors
            const errorRegion = document.createElement('div');
            errorRegion.setAttribute('aria-live', 'polite');
            errorRegion.setAttribute('aria-atomic', 'true');
            errorRegion.className = 'sr-only';
            errorRegion.id = `form-errors-${Math.random().toString(36).substr(2, 9)}`;
            form.appendChild(errorRegion);
        });

        // Required field indicators
        document.querySelectorAll('input[required], select[required], textarea[required]').forEach(field => {
            field.setAttribute('aria-required', 'true');
            
            const label = field.closest('.form-group')?.querySelector('label');
            if (label && !label.textContent.includes('*')) {
                label.innerHTML += ' <span aria-label="فیلد اجباری">*</span>';
            }
        });
    }

    /**
     * Setup skip links for keyboard navigation
     */
    setupSkipLinks() {
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-link';
        skipLink.textContent = 'پرش به محتوای اصلی';
        document.body.insertBefore(skipLink, document.body.firstChild);

        // Ensure main content has proper ID
        const mainContent = document.querySelector('main, .main-content, #main');
        if (mainContent && !mainContent.id) {
            mainContent.id = 'main-content';
        }
    }

    /**
     * Announce page changes for screen readers
     */
    announcePageChanges() {
        // Create announcement region
        const announcer = document.createElement('div');
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        announcer.className = 'sr-only';
        announcer.id = 'page-announcer';
        document.body.appendChild(announcer);

        // Announce route changes (for SPA-like behavior)
        let lastUrl = location.href;
        new MutationObserver(() => {
            const url = location.href;
            if (url !== lastUrl) {
                lastUrl = url;
                const pageTitle = document.title;
                announcer.textContent = `صفحه تغییر کرد به: ${pageTitle}`;
            }
        }).observe(document, { subtree: true, childList: true });
    }

    /**
     * Add screen reader only text utility
     */
    static addScreenReaderText(element, text) {
        const srText = document.createElement('span');
        srText.className = 'sr-only';
        srText.textContent = text;
        element.appendChild(srText);
    }
}

// Screen reader only utility class
const srOnlyStyle = document.createElement('style');
srOnlyStyle.textContent = `
    .sr-only {
        position: absolute !important;
        width: 1px !important;
        height: 1px !important;
        padding: 0 !important;
        margin: -1px !important;
        overflow: hidden !important;
        clip: rect(0, 0, 0, 0) !important;
        white-space: nowrap !important;
        border: 0 !important;
    }
`;
document.head.appendChild(srOnlyStyle);

// Initialize accessibility manager when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new AccessibilityManager();
    });
} else {
    new AccessibilityManager();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AccessibilityManager;
}