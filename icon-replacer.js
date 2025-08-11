// Icon replacement script to replace Font Awesome icons with SVGs

const iconMap = {
    'fa-search': `<svg class="icon icon-search" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/>
        <line x1="16.65" y1="16.65" x2="21" y2="21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    
    'fa-heart': `<svg class="icon icon-heart" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 21s-6.716-4.534-9.193-7.011C1.222 12.404 1 10.8 1.8 9.5 3.5 6.7 7.2 6.2 9.2 8.3L12 11l2.8-2.7c2-2.1 5.7-1.6 7.4 1.2.8 1.3.6 2.9-1.007 4.489C18.716 16.466 12 21 12 21z"/>
    </svg>`,
    
    'far fa-heart': `<svg class="icon icon-heart-outline" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 21s-6.716-4.534-9.193-7.011C1.222 12.404 1 10.8 1.8 9.5 3.5 6.7 7.2 6.2 9.2 8.3L12 11l2.8-2.7c2-2.1 5.7-1.6 7.4 1.2.8 1.3.6 2.9-1.007 4.489C18.716 16.466 12 21 12 21z" stroke="currentColor" stroke-width="2"/>
    </svg>`,
    
    'fa-balance-scale': `<svg class="icon icon-compare" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M10 3H5a2 2 0 0 0-2 2v12h2V5h5V3zm9 4h-5v2h5v9h2V9a2 2 0 0 0-2-2zM8 7h8v2H8V7zm0 4h8v2H8v-2zm0 4h8v2H8v-2z"/>
    </svg>`,
    
    'fa-shopping-cart': `<svg class="icon icon-cart" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M7 4h-2l-1 2H1v2h2l3.6 7.59-1.35 2.44A2 2 0 0 0 7 20h12v-2H7.42a.25.25 0 0 1-.22-.13l.03-.06L8.1 15h7.45a2 2 0 0 0 1.8-1.1l3.58-7.16A1 1 0 0 0 20 5H7zm3 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm9 0a2 2 0 1 0 .001 4.001A2 2 0 0 0 19 19z"/>
    </svg>`,
    
    'fa-user': `<svg class="icon icon-user" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm0 2c-5.33 0-8 2.67-8 6v2h16v-2c0-3.33-2.67-6-8-6z"/>
    </svg>`,
    
    'fa-bars': `<svg class="icon icon-menu" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z"/>
    </svg>`,
    
    'fa-leaf': `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.06.54C6.88 17.44 8.8 12.85 17 11v2.5L21 10l-4-3.5V8zm-5 4c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm2.83-2c-.91.86-2.13 1.36-3.51 1.4-1.38-.04-2.6-.54-3.51-1.4C8.32 9.52 9.54 9.02 10.92 9s2.6.52 4.09 1c-.5.46-1.16.85-2.08.95z"/>
    </svg>`
};

// Replace all Font Awesome icons on page load
function replaceAllIcons() {
    document.querySelectorAll('i[class*="fa-"]').forEach(icon => {
        const classes = icon.className.split(' ');
        
        // Find matching icon class
        for (const cls of classes) {
            if (iconMap[cls]) {
                const svgElement = document.createElement('div');
                svgElement.innerHTML = iconMap[cls];
                const svg = svgElement.firstElementChild;
                
                // Copy any additional classes (except Font Awesome ones)
                const additionalClasses = classes.filter(c => !c.startsWith('fa'));
                if (additionalClasses.length > 0) {
                    svg.classList.add(...additionalClasses);
                }
                
                // Replace the icon
                icon.parentNode.replaceChild(svg, icon);
                break;
            }
            
            // Handle combined classes like "far fa-heart"
            const combinedClass = classes.filter(c => c.startsWith('fa')).join(' ');
            if (iconMap[combinedClass]) {
                const svgElement = document.createElement('div');
                svgElement.innerHTML = iconMap[combinedClass];
                const svg = svgElement.firstElementChild;
                
                const additionalClasses = classes.filter(c => !c.startsWith('fa'));
                if (additionalClasses.length > 0) {
                    svg.classList.add(...additionalClasses);
                }
                
                icon.parentNode.replaceChild(svg, icon);
                break;
            }
        }
    });
}

// Run on DOM content loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', replaceAllIcons);
} else {
    replaceAllIcons();
}

// Also run after a short delay to catch dynamically added icons
setTimeout(replaceAllIcons, 100);