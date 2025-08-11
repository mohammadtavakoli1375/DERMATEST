// Performance Monitoring System
class PerformanceMonitor {
    constructor() {
        this.metrics = {
            pageLoad: 0,
            firstContentfulPaint: 0,
            largestContentfulPaint: 0,
            cumulativeLayoutShift: 0,
            firstInputDelay: 0
        };
        this.init();
    }

    init() {
        // Wait for page to load
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.measureMetrics());
        } else {
            this.measureMetrics();
        }

        // Measure Web Vitals
        this.measureWebVitals();
    }

    measureMetrics() {
        // Page Load Time
        if (performance.timing) {
            this.metrics.pageLoad = performance.timing.loadEventEnd - performance.timing.navigationStart;
        }

        // Navigation Timing API v2
        if (performance.getEntriesByType) {
            const navigation = performance.getEntriesByType('navigation')[0];
            if (navigation) {
                this.metrics.pageLoad = navigation.loadEventEnd - navigation.fetchStart;
            }
        }

        this.logMetrics();
    }

    measureWebVitals() {
        // First Contentful Paint
        if (performance.getEntriesByType) {
            const paintEntries = performance.getEntriesByType('paint');
            const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint');
            if (fcpEntry) {
                this.metrics.firstContentfulPaint = fcpEntry.startTime;
            }
        }

        // Largest Contentful Paint
        if ('PerformanceObserver' in window) {
            try {
                const lcpObserver = new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntries();
                    const lastEntry = entries[entries.length - 1];
                    this.metrics.largestContentfulPaint = lastEntry.startTime;
                });
                lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
            } catch (e) {
                console.warn('LCP measurement not supported:', e);
            }

            // Cumulative Layout Shift
            try {
                const clsObserver = new PerformanceObserver((entryList) => {
                    for (const entry of entryList.getEntries()) {
                        if (!entry.hadRecentInput) {
                            this.metrics.cumulativeLayoutShift += entry.value;
                        }
                    }
                });
                clsObserver.observe({ entryTypes: ['layout-shift'] });
            } catch (e) {
                console.warn('CLS measurement not supported:', e);
            }

            // First Input Delay
            try {
                const fidObserver = new PerformanceObserver((entryList) => {
                    for (const entry of entryList.getEntries()) {
                        this.metrics.firstInputDelay = entry.processingStart - entry.startTime;
                    }
                });
                fidObserver.observe({ entryTypes: ['first-input'] });
            } catch (e) {
                console.warn('FID measurement not supported:', e);
            }
        }
    }

    logMetrics() {
        console.group('🚀 Performance Metrics');
        console.log(`📊 Page Load Time: ${this.metrics.pageLoad}ms`);
        console.log(`🎨 First Contentful Paint: ${this.metrics.firstContentfulPaint}ms`);
        console.log(`🖼️ Largest Contentful Paint: ${this.metrics.largestContentfulPaint}ms`);
        console.log(`📐 Cumulative Layout Shift: ${this.metrics.cumulativeLayoutShift}`);
        console.log(`⚡ First Input Delay: ${this.metrics.firstInputDelay}ms`);
        console.groupEnd();

        // Store metrics for analytics
        this.storeMetrics();
    }

    storeMetrics() {
        try {
            const performanceData = {
                timestamp: Date.now(),
                url: window.location.href,
                userAgent: navigator.userAgent,
                metrics: this.metrics
            };
            
            // Store in localStorage for later analysis
            const existingData = JSON.parse(localStorage.getItem('performanceMetrics') || '[]');
            existingData.push(performanceData);
            
            // Keep only last 50 entries
            if (existingData.length > 50) {
                existingData.splice(0, existingData.length - 50);
            }
            
            localStorage.setItem('performanceMetrics', JSON.stringify(existingData));
        } catch (e) {
            console.warn('Could not store performance metrics:', e);
        }
    }

    getMetrics() {
        return this.metrics;
    }

    // Resource timing analysis
    analyzeResources() {
        if (!performance.getEntriesByType) return;

        const resources = performance.getEntriesByType('resource');
        const analysis = {
            slowResources: [],
            totalSize: 0,
            resourceTypes: {}
        };

        resources.forEach(resource => {
            const duration = resource.responseEnd - resource.startTime;
            const size = resource.transferSize || 0;
            
            analysis.totalSize += size;
            
            // Categorize by type
            const type = this.getResourceType(resource.name);
            if (!analysis.resourceTypes[type]) {
                analysis.resourceTypes[type] = { count: 0, totalSize: 0, totalTime: 0 };
            }
            analysis.resourceTypes[type].count++;
            analysis.resourceTypes[type].totalSize += size;
            analysis.resourceTypes[type].totalTime += duration;
            
            // Flag slow resources (>1s)
            if (duration > 1000) {
                analysis.slowResources.push({
                    name: resource.name,
                    duration: Math.round(duration),
                    size: Math.round(size / 1024) + 'KB'
                });
            }
        });

        console.group('📦 Resource Analysis');
        console.log('Slow Resources (>1s):', analysis.slowResources);
        console.log('Total Transfer Size:', Math.round(analysis.totalSize / 1024) + 'KB');
        console.log('Resource Types:', analysis.resourceTypes);
        console.groupEnd();

        return analysis;
    }

    getResourceType(url) {
        if (url.includes('.css')) return 'CSS';
        if (url.includes('.js')) return 'JavaScript';
        if (url.match(/\.(png|jpg|jpeg|gif|svg|webp)$/i)) return 'Image';
        if (url.match(/\.(woff|woff2|ttf|otf)$/i)) return 'Font';
        return 'Other';
    }
}

// Initialize performance monitoring
if (typeof window !== 'undefined') {
    window.performanceMonitor = new PerformanceMonitor();
    
    // Analyze resources after page load
    window.addEventListener('load', () => {
        setTimeout(() => {
            window.performanceMonitor.analyzeResources();
        }, 2000);
    });
}