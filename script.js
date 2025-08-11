// Shopping Cart functionality
let cart = [];
let cartCount = 0;

// Dashboard Data Management
class DashboardData {
    constructor() {
        this.customers = JSON.parse(localStorage.getItem('customers')) || [];
        this.orders = JSON.parse(localStorage.getItem('orders')) || [];
        this.products = JSON.parse(localStorage.getItem('products')) || [];
    }
    
    getCustomerStats() {
        const totalCustomers = this.customers.length;
        const activeCustomers = this.customers.filter(c => c.status === 'active').length;
        const vipCustomers = this.customers.filter(c => c.isVip).length;
        
        return {
            total: totalCustomers,
            active: activeCustomers,
            vip: vipCustomers
        };
    }
    
    getOrderStats() {
        const totalOrders = this.orders.length;
        const totalRevenue = this.orders.reduce((sum, order) => sum + (order.total || 0), 0);
        
        return {
            total: totalOrders,
            revenue: totalRevenue
        };
    }
}

// Global dashboard data instance
let dashboardData = null;

// DOM Elements
const cartCountElement = document.querySelector('.cart-btn .count');
const addToCartButtons = document.querySelectorAll('.add-to-cart');
const searchInput = document.querySelector('.search-box input');
const navLinks = document.querySelectorAll('.nav a');

// Initialize the website
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    initializeCart();
    updateCartCount();
    initializeUserAuth();
    initializeQuizScrollButton();
    updateCompareCount();
    checkForQuizHash();
    

    
    initializeNavigation();
    initializeSearch();
    initializeAnimations();
    initializeQuiz();
    initializeBlog();
    initializeSmartRecommendations();
    initializeProductTabs();
});

// Initialize Dashboard Data
function initializeDashboard() {
    dashboardData = new DashboardData();
    updateDashboardStats();
}

// Update Dashboard Statistics
function updateDashboardStats() {
    if (!dashboardData) return;
    
    const customerStats = dashboardData.getCustomerStats();
    const orderStats = dashboardData.getOrderStats();
    
    // Update overview stats if elements exist
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        const label = card.querySelector('.stat-label');
        const number = card.querySelector('.stat-number');
        
        if (label && number) {
            const labelText = label.textContent;
            
            if (labelText.includes('سفارش')) {
                number.textContent = orderStats.total;
            } else if (labelText.includes('علاقه')) {
                // Keep wishlist count as is
            } else if (labelText.includes('امتیاز')) {
                // Keep loyalty points as is
            } else if (labelText.includes('یادآور')) {
                // Keep reminders as is
            }
        }
    });
    
    // Render orders table
    renderOrdersTable();
}

// Render orders table in dashboard
function renderOrdersTable() {
    const tbody = document.getElementById('orders-table-body');
    if (!tbody || !dashboardData) return;
    
    const orders = dashboardData.orders;
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #666;">هیچ سفارشی یافت نشد</td></tr>';
        return;
    }
    
    tbody.innerHTML = orders.map(order => {
        const statusText = {
            'pending': 'در حال پردازش',
            'processing': 'در حال پردازش', 
            'shipped': 'ارسال شده',
            'delivered': 'تحویل شده',
            'cancelled': 'لغو شده'
        };
        
        const statusClass = {
            'pending': 'status-processing',
            'processing': 'status-processing',
            'shipped': 'status-shipped', 
            'delivered': 'status-delivered',
            'cancelled': 'status-cancelled'
        };
        
        return `
            <tr>
                <td>#${order.id}</td>
                <td>${order.date}</td>
                <td>${order.total.toLocaleString('fa-IR')} تومان</td>
                <td><span class="order-status ${statusClass[order.status] || 'status-processing'}">${statusText[order.status] || 'در حال پردازش'}</span></td>
                <td><button class="btn-sm" onclick="viewOrderDetails(${order.id})">مشاهده</button></td>
            </tr>
        `;
    }).join('');
}

// View order details (placeholder function)
function viewOrderDetails(orderId) {
    alert(`مشاهده جزئیات سفارش #${orderId}`);
}

// Refresh dashboard data from localStorage
function refreshDashboardData() {
    if (dashboardData) {
        dashboardData.customers = JSON.parse(localStorage.getItem('customers')) || [];
        dashboardData.orders = JSON.parse(localStorage.getItem('orders')) || [];
        dashboardData.products = JSON.parse(localStorage.getItem('products')) || [];
        updateDashboardStats();
    }
}

// Listen for localStorage changes
window.addEventListener('storage', function(e) {
    if (e.key === 'customers' || e.key === 'orders' || e.key === 'products') {
        refreshDashboardData();
    }
    if (e.key === 'compare') {
        updateCompareCount();
    }
});

// Periodically refresh data (in case of same-tab updates)
setInterval(refreshDashboardData, 5000);

// Quiz System
let currentQuestion = 1;
let quizAnswers = {};
const totalQuestions = 12;

const quizQuestions = [
    {
        id: 1,
        question: "صبح‌ها پس از بیدار شدن، پوست صورت شما چگونه است؟",
        options: [
            { value: "oily", text: "چرب و براق" },
            { value: "dry", text: "خشک و کشیده" },
            { value: "normal", text: "نرم و راحت" },
            { value: "combination", text: "T-zone چرب، بقیه نرمال" }
        ]
    },
    {
        id: 2,
        question: "اندازه منافذ پوست شما چگونه است؟",
        options: [
            { value: "oily", text: "بزرگ و قابل مشاهده" },
            { value: "normal", text: "متوسط" },
            { value: "dry", text: "ریز و نامحسوس" },
            { value: "combination", text: "در T-zone بزرگ، در بقیه ریز" }
        ]
    },
    {
        id: 3,
        question: "چند وقت یکبار احساس می‌کنید پوستتان نیاز به شستشو دارد؟",
        options: [
            { value: "oily", text: "چندین بار در روز" },
            { value: "combination", text: "دو بار در روز" },
            { value: "normal", text: "یکبار در روز" },
            { value: "dry", text: "هر دو روز یکبار" }
        ]
    },
    {
        id: 4,
        question: "پوست شما چقدر به جوش و آکنه مستعد است؟",
        options: [
            { value: "oily", text: "خیلی زیاد" },
            { value: "combination", text: "متوسط" },
            { value: "normal", text: "کم" },
            { value: "dry", text: "اصلاً" }
        ]
    },
    {
        id: 5,
        question: "پس از شستشو، پوست شما چه احساسی دارد؟",
        options: [
            { value: "dry", text: "کشیده و خشک" },
            { value: "sensitive", text: "سوزش و قرمزی" },
            { value: "normal", text: "راحت و تمیز" },
            { value: "oily", text: "بعد از مدتی دوباره چرب" }
        ]
    },
    {
        id: 6,
        question: "در معرض آفتاب، پوست شما چه واکنشی نشان می‌دهد؟",
        options: [
            { value: "sensitive", text: "سریع قرمز و سوخته می‌شود" },
            { value: "normal", text: "کم‌کم برنزه می‌شود" },
            { value: "oily", text: "چرب‌تر می‌شود" },
            { value: "dry", text: "خشک‌تر می‌شود" }
        ]
    },
    {
        id: 7,
        question: "آرایش روی پوست شما چقدر دوام می‌آورد؟",
        options: [
            { value: "oily", text: "کم‌تر از ۴ ساعت" },
            { value: "combination", text: "۴ تا ۶ ساعت" },
            { value: "normal", text: "۶ تا ۸ ساعت" },
            { value: "dry", text: "بیش از ۸ ساعت" }
        ]
    },
    {
        id: 8,
        question: "پوست شما چقدر به محصولات جدید حساس است؟",
        options: [
            { value: "sensitive", text: "خیلی حساس" },
            { value: "dry", text: "نسبتاً حساس" },
            { value: "normal", text: "کم حساس" },
            { value: "oily", text: "اصلاً حساس نیست" }
        ]
    },
    {
        id: 9,
        question: "در فصل زمستان، پوست شما چگونه است؟",
        options: [
            { value: "dry", text: "خیلی خشک و پوسته‌پوسته" },
            { value: "sensitive", text: "قرمز و حساس" },
            { value: "normal", text: "کمی خشک‌تر از معمول" },
            { value: "oily", text: "هنوز هم چرب" }
        ]
    },
    {
        id: 10,
        question: "چین و چروک در پوست شما چگونه ظاهر می‌شود؟",
        options: [
            { value: "dry", text: "زود ظاهر می‌شود" },
            { value: "sensitive", text: "در نواحی حساس زودتر" },
            { value: "normal", text: "در سن مناسب" },
            { value: "oily", text: "دیر ظاهر می‌شود" }
        ]
    },
    {
        id: 11,
        question: "بعد از استفاده از کرم مرطوب‌کننده، پوست شما چه حالی دارد؟",
        options: [
            { value: "dry", text: "هنوز هم خشک است" },
            { value: "normal", text: "نرم و راحت می‌شود" },
            { value: "oily", text: "چرب و براق می‌شود" },
            { value: "sensitive", text: "گاهی سوزش دارد" }
        ]
    },
    {
        id: 12,
        question: "در مجموع، بیشترین نگرانی شما در مورد پوستتان چیست؟",
        options: [
            { value: "oily", text: "چربی و جوش" },
            { value: "dry", text: "خشکی و پیری زودرس" },
            { value: "sensitive", text: "حساسیت و قرمزی" },
            { value: "combination", text: "عدم تعادل در نواحی مختلف" }
        ]
    }
];

function initializeQuiz() {
    // Quiz start buttons
    const quizButtons = document.querySelectorAll('.quiz-btn, .skin-quiz-btn');
    quizButtons.forEach(btn => {
        btn.addEventListener('click', startQuiz);
    });

    // Quiz navigation
    const nextBtn = document.querySelector('.quiz-next');
    const prevBtn = document.querySelector('.quiz-prev');
    const submitBtn = document.querySelector('.quiz-submit');

    if (nextBtn) nextBtn.addEventListener('click', nextQuestion);
    if (prevBtn) prevBtn.addEventListener('click', prevQuestion);
    if (submitBtn) submitBtn.addEventListener('click', submitQuiz);

    // Quiz option selection
    document.addEventListener('change', function(e) {
        if (e.target.type === 'radio' && e.target.name.startsWith('q')) {
            const questionNum = parseInt(e.target.name.substring(1));
            quizAnswers[questionNum] = e.target.value;
            
            // Enable next button
            if (nextBtn) nextBtn.disabled = false;
            
            // Update submit button state
            if (submitBtn) {
                submitBtn.disabled = Object.keys(quizAnswers).length < totalQuestions;
            }
        }
    });
}

function startQuiz() {
    currentQuestion = 1;
    quizAnswers = {};
    
    // Hide other sections
    document.querySelectorAll('section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Show quiz section
    const quizSection = document.getElementById('quiz');
    if (quizSection) {
        quizSection.style.display = 'block';
        generateQuizQuestions();
        updateQuizProgress();
    }
}

function generateQuizQuestions() {
    const quizContent = document.querySelector('.quiz-content');
    if (!quizContent) return;

    quizContent.innerHTML = '';
    
    quizQuestions.forEach((q, index) => {
        const questionCard = document.createElement('div');
        questionCard.className = `question-card ${index === 0 ? 'active' : ''}`;
        questionCard.setAttribute('data-question', q.id);
        
        questionCard.innerHTML = `
            <h3>${q.question}</h3>
            <div class="quiz-options">
                ${q.options.map(option => `
                    <label class="quiz-option">
                        <input type="radio" name="q${q.id}" value="${option.value}">
                        <span class="option-text">${option.text}</span>
                    </label>
                `).join('')}
            </div>
        `;
        
        quizContent.appendChild(questionCard);
    });
}

function nextQuestion() {
    if (currentQuestion < totalQuestions) {
        // Hide current question
        const currentCard = document.querySelector(`[data-question="${currentQuestion}"]`);
        if (currentCard) currentCard.classList.remove('active');
        
        currentQuestion++;
        
        // Show next question
        const nextCard = document.querySelector(`[data-question="${currentQuestion}"]`);
        if (nextCard) nextCard.classList.add('active');
        
        updateQuizProgress();
        updateQuizNavigation();
    }
}

function prevQuestion() {
    if (currentQuestion > 1) {
        // Hide current question
        const currentCard = document.querySelector(`[data-question="${currentQuestion}"]`);
        if (currentCard) currentCard.classList.remove('active');
        
        currentQuestion--;
        
        // Show previous question
        const prevCard = document.querySelector(`[data-question="${currentQuestion}"]`);
        if (prevCard) prevCard.classList.add('active');
        
        updateQuizProgress();
        updateQuizNavigation();
    }
}

function updateQuizProgress() {
    const progressFill = document.querySelector('.progress-fill');
    const currentQuestionSpan = document.querySelector('.current-question');
    
    if (progressFill) {
        const progress = (currentQuestion / totalQuestions) * 100;
        progressFill.style.width = `${progress}%`;
    }
    
    if (currentQuestionSpan) {
        currentQuestionSpan.textContent = currentQuestion;
    }
}

function updateQuizNavigation() {
    const nextBtn = document.querySelector('.quiz-next');
    const prevBtn = document.querySelector('.quiz-prev');
    const submitBtn = document.querySelector('.quiz-submit');
    
    if (prevBtn) {
        prevBtn.disabled = currentQuestion === 1;
    }
    
    if (currentQuestion === totalQuestions) {
        if (nextBtn) nextBtn.style.display = 'none';
        if (submitBtn) {
            submitBtn.style.display = 'inline-block';
            // Enable submit button only if all questions are answered
            submitBtn.disabled = Object.keys(quizAnswers).length < totalQuestions;
        }
    } else {
        if (nextBtn) {
            nextBtn.style.display = 'inline-block';
            nextBtn.disabled = !quizAnswers[currentQuestion];
        }
        if (submitBtn) submitBtn.style.display = 'none';
    }
}

function submitQuiz() {
    // Check if all questions are answered
    if (Object.keys(quizAnswers).length < totalQuestions) {
        alert('لطفاً به همه سوالات پاسخ دهید.');
        return;
    }
    
    const skinType = calculateSkinType();
    showQuizResults(skinType);
}

function calculateSkinType() {
    const scores = {
        oily: 0,
        dry: 0,
        normal: 0,
        combination: 0,
        sensitive: 0
    };
    
    Object.values(quizAnswers).forEach(answer => {
        scores[answer]++;
    });
    
    // Special logic for sensitive skin - if 3 or more sensitive answers, it's sensitive
    if (scores.sensitive >= 3) {
        return 'sensitive';
    }
    
    // Find the skin type with highest score (excluding sensitive)
    let maxScore = 0;
    let skinType = 'normal';
    
    for (const [type, score] of Object.entries(scores)) {
        if (type !== 'sensitive' && score > maxScore) {
            maxScore = score;
            skinType = type;
        }
    }
    
    // If combination and oily/dry are close, prefer combination
    if (scores.combination >= 2 && (scores.oily >= 2 || scores.dry >= 2)) {
        return 'combination';
    }
    
    return skinType;
}

function showQuizResults(skinType) {
    // Hide quiz section
    const quizSection = document.getElementById('quiz');
    if (quizSection) quizSection.style.display = 'none';
    
    // Show results section
    const resultsSection = document.getElementById('quiz-results');
    if (resultsSection) {
        resultsSection.style.display = 'block';
        updateResultsContent(skinType);
    }
}

function updateResultsContent(skinType) {
    const skinTypeData = {
        oily: {
            name: 'چرب',
            icon: 'fas fa-tint',
            characteristics: [
                'تولید چربی بیش از حد',
                'منافذ بزرگ و قابل مشاهده',
                'مستعد جوش و آکنه',
                'براق شدن سریع پوست'
            ]
        },
        dry: {
            name: 'خشک',
            icon: 'fas fa-sun',
            characteristics: [
                'کمبود رطوبت و چربی طبیعی',
                'احساس کشیدگی و خشکی',
                'منافذ کوچک و نامحسوس',
                'مستعد چروک زودرس'
            ]
        },
        normal: {
            name: 'نرمال',
            icon: 'fas fa-leaf',
            characteristics: [
                'تعادل مناسب چربی و رطوبت',
                'منافذ متوسط',
                'بافت نرم و صاف',
                'کمتر مستعد مشکلات پوستی'
            ]
        },
        combination: {
            name: 'مختلط',
            icon: 'fas fa-adjust',
            characteristics: [
                'T-zone چرب (پیشانی، بینی، چانه)',
                'گونه‌ها نرمال یا خشک',
                'منافذ متفاوت در نواحی مختلف',
                'نیاز به مراقبت متفاوت'
            ]
        },
        sensitive: {
            name: 'حساس',
            icon: 'fas fa-exclamation-triangle',
            characteristics: [
                'واکنش سریع به محصولات',
                'قرمزی و التهاب',
                'احساس سوزش یا خارش',
                'نیاز به محصولات ملایم'
            ]
        }
    };
    
    const data = skinTypeData[skinType];
    
    // Update skin type name and icon
    const skinTypeName = document.querySelector('.skin-type-name');
    const skinTypeIcon = document.querySelector('.skin-type-icon i');
    
    if (skinTypeName) skinTypeName.textContent = data.name;
    if (skinTypeIcon) skinTypeIcon.className = data.icon;
    
    // Update characteristics
    const characteristicsList = document.querySelector('.skin-characteristics');
    if (characteristicsList) {
        characteristicsList.innerHTML = data.characteristics
            .map(char => `<li>${char}</li>`)
            .join('');
    }
    
    // Store user's skin type
    localStorage.setItem('userSkinType', skinType);
    
    // Generate skin routine for results page
    generateSkinRoutine(skinType);
    
    // Generate product recommendations for results page
    generateRecommendations(skinType);
    
    // Add event listeners for result actions
    const viewProductsBtn = document.querySelector('.result-actions .btn-primary');
    const retakeQuizBtn = document.querySelector('.result-actions .btn-secondary');
    
    if (viewProductsBtn) {
        viewProductsBtn.onclick = () => {
            window.location.href = `shop.html?category=${skinType}`;
        };
    }
    
    if (retakeQuizBtn) {
        retakeQuizBtn.onclick = () => {
            // Reset quiz
            currentQuestion = 1;
            quizAnswers = {};
            
            // Hide results and show quiz
            const resultsSection = document.getElementById('quiz-results');
            const quizSection = document.getElementById('quiz');
            
            if (resultsSection) resultsSection.style.display = 'none';
            if (quizSection) {
                quizSection.style.display = 'block';
                // Reset to first question
                const allQuestions = document.querySelectorAll('.question-card');
                allQuestions.forEach((card, index) => {
                    card.classList.toggle('active', index === 0);
                });
                updateQuizProgress();
                updateQuizNavigation();
            }
        };
    }
    
    // Update smart recommendations
    updateSmartRecommendations(skinType);
}

// Blog System
function initializeBlog() {
    // Blog navigation
    const blogLinks = document.querySelectorAll('a[href="#blog"]');
    blogLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('blog').scrollIntoView({ behavior: 'smooth' });
        });
    });
    
    // Read more buttons
    const readMoreLinks = document.querySelectorAll('.read-more');
    readMoreLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            // Here you would typically navigate to the full blog post
            showNotification('این قابلیت به زودی اضافه خواهد شد', 'info');
        });
    });
}

// Smart Recommendations System
function initializeSmartRecommendations() {
    const userSkinType = localStorage.getItem('userSkinType');
    
    if (userSkinType) {
        updateSmartRecommendations(userSkinType);
    }
}

// Initialize Product Tabs
function initializeProductTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const productsGrid = document.querySelector('.products-grid');
    
    if (!tabButtons.length || !productsGrid) return;
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            tabButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get the tab type
            const tabType = this.dataset.tab;
            
            // Update products based on tab
            updateProductsDisplay(tabType);
        });
    });
}

function updateProductsDisplay(tabType) {
    const productsGrid = document.querySelector('.products-grid');
    if (!productsGrid) return;
    
    // Add loading animation
    productsGrid.style.opacity = '0.5';
    
    setTimeout(() => {
        // Here you would normally fetch products from an API
        // For now, we'll just show a notification
        showNotification(`نمایش محصولات ${getTabTitle(tabType)}`, 'success');
        
        // Remove loading animation
        productsGrid.style.opacity = '1';
    }, 300);
}

function getTabTitle(tabType) {
    const titles = {
        'bestsellers': 'پرفروش',
        'discounted': 'تخفیف‌دار',
        'new': 'جدید'
    };
    return titles[tabType] || 'همه';
}

function updateSmartRecommendations(skinType) {
    const recommendationNotice = document.querySelector('.recommendation-notice');
    const recommendationsGrid = document.querySelector('.recommendations-grid');
    
    if (recommendationNotice) recommendationNotice.style.display = 'none';
    if (recommendationsGrid) {
        recommendationsGrid.style.display = 'grid';
        generateRecommendations(skinType);
    }
}

function generateSkinRoutine(skinType) {
    const routineSteps = document.querySelector('.routine-steps');
    if (!routineSteps) return;
    
    const routines = {
        oily: [
            { step: 1, time: 'صبح', action: 'شستشو با ژل پاک‌کننده', description: 'برای کنترل چربی اضافی' },
            { step: 2, time: 'صبح', action: 'استفاده از تونر', description: 'برای بستن منافذ و کنترل چربی' },
            { step: 3, time: 'صبح', action: 'کرم مرطوب‌کننده سبک', description: 'فرمول غیر چرب و سریع جذب' },
            { step: 4, time: 'صبح', action: 'ضد آفتاب', description: 'SPF 30 یا بالاتر' },
            { step: 5, time: 'شب', action: 'شستشو مجدد', description: 'پاک‌سازی عمیق پوست' },
            { step: 6, time: 'شب', action: 'سرم یا کرم شب', description: 'حاوی اسید سالیسیلیک یا رتینول' }
        ],
        dry: [
            { step: 1, time: 'صبح', action: 'شستشو با شیر پاک‌کننده', description: 'ملایم و مرطوب‌کننده' },
            { step: 2, time: 'صبح', action: 'سرم آبرسان', description: 'حاوی هیالورونیک اسید' },
            { step: 3, time: 'صبح', action: 'کرم مرطوب‌کننده غنی', description: 'برای تأمین رطوبت طولانی مدت' },
            { step: 4, time: 'صبح', action: 'ضد آفتاب', description: 'SPF 30 یا بالاتر' },
            { step: 5, time: 'شب', action: 'پاک‌کننده ملایم', description: 'بدون خشک کردن پوست' },
            { step: 6, time: 'شب', action: 'کرم شب مغذی', description: 'حاوی سرامید و ویتامین E' }
        ],
        normal: [
            { step: 1, time: 'صبح', action: 'شستشو با ژل ملایم', description: 'حفظ تعادل طبیعی پوست' },
            { step: 2, time: 'صبح', action: 'تونر متعادل‌کننده', description: 'برای تنظیم pH پوست' },
            { step: 3, time: 'صبح', action: 'کرم مرطوب‌کننده روزانه', description: 'مناسب برای استفاده روزانه' },
            { step: 4, time: 'صبح', action: 'ضد آفتاب', description: 'SPF 30 یا بالاتر' },
            { step: 5, time: 'شب', action: 'شستشو مجدد', description: 'پاک‌سازی آرام پوست' },
            { step: 6, time: 'شب', action: 'کرم شب', description: 'برای تغذیه و ترمیم شبانه' }
        ],
        combination: [
            { step: 1, time: 'صبح', action: 'شستشو با ژل متعادل', description: 'مناسب برای نواحی مختلف' },
            { step: 2, time: 'صبح', action: 'تونر در T-zone', description: 'فقط روی نواحی چرب' },
            { step: 3, time: 'صبح', action: 'کرم مرطوب‌کننده متفاوت', description: 'سبک در T-zone، غنی در گونه‌ها' },
            { step: 4, time: 'صبح', action: 'ضد آفتاب', description: 'SPF 30 یا بالاتر' },
            { step: 5, time: 'شب', action: 'شستشو دوگانه', description: 'مراقبت از نواحی مختلف' },
            { step: 6, time: 'شب', action: 'کرم شب متناسب', description: 'بر اساس نیاز هر ناحیه' }
        ],
        sensitive: [
            { step: 1, time: 'صبح', action: 'شستشو با محصول ملایم', description: 'بدون عطر و مواد محرک' },
            { step: 2, time: 'صبح', action: 'تونر آرامش‌بخش', description: 'حاوی آلوئه ورا یا کاموملا' },
            { step: 3, time: 'صبح', action: 'کرم مرطوب‌کننده حساس', description: 'فرمول هیپوآلرژنیک' },
            { step: 4, time: 'صبح', action: 'ضد آفتاب معدنی', description: 'SPF 30 یا بالاتر، بدون مواد شیمیایی' },
            { step: 5, time: 'شب', action: 'پاک‌کننده فوق ملایم', description: 'بدون اصطکاک و تحریک' },
            { step: 6, time: 'شب', action: 'کرم شب آرامش‌بخش', description: 'حاوی مواد ضد التهاب' }
        ]
    };
    
    const routine = routines[skinType] || routines.normal;
    
    routineSteps.innerHTML = routine.map(step => `
        <div class="routine-step">
            <div class="step-number">${step.step}</div>
            <div class="step-content">
                <div class="step-time">${step.time}</div>
                <h5>${step.action}</h5>
                <p>${step.description}</p>
            </div>
        </div>
    `).join('');
}

function generateRecommendations(skinType) {
    const recommendationsGrid = document.querySelector('.recommended-grid');
    if (!recommendationsGrid) return;
    
    const recommendations = getRecommendationsBySkinType(skinType);
    
    recommendationsGrid.innerHTML = recommendations.map(product => `
        <div class="product-card recommended">
            <div class="product-image">
                <div class="product-placeholder"></div>
                <div class="product-badge">پیشنهاد ویژه</div>
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">
                    <span class="current-price">${product.price.toLocaleString()} تومان</span>
                </div>
                <button class="btn btn-primary add-to-cart" data-product="${product.id}">
                    <i class="fas fa-shopping-cart"></i>
                    افزودن به سبد
                </button>
            </div>
        </div>
    `).join('');
}

function getRecommendationsBySkinType(skinType) {
    // محصولات از پنل مدیریت بارگذاری می‌شوند - بدون داده نمونه
    const products = JSON.parse(localStorage.getItem('products')) || [];
    
    // فیلتر محصولات بر اساس نوع پوست
    return products.filter(product => {
        if (!product.skinType) return false;
        return product.skinType.toLowerCase().includes(skinType.toLowerCase()) || 
               product.category?.toLowerCase().includes(skinType.toLowerCase());
    }).slice(0, 3); // حداکثر 3 محصول
}

// Cart Functions
function initializeCart() {
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productCard = this.closest('.product-card');
            const product = {
                name: productCard.querySelector('h3').textContent,
                price: productCard.querySelector('.current-price').textContent,
                brand: productCard.querySelector('.product-brand').textContent
            };
            
            addToCart(product);
            showAddToCartAnimation(this);
        });
    });
}

function addToCart(product) {
    cart.push(product);
    cartCount++;
    updateCartCount();
    
    // Show success message
    showNotification('محصول به سبد خرید اضافه شد!', 'success');
}

function updateCartCount() {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
        
        // Add animation to cart icon
        cartCountElement.parentElement.classList.add('cart-bounce');
        setTimeout(() => {
            cartCountElement.parentElement.classList.remove('cart-bounce');
        }, 300);
    }
}

// Update compare count from localStorage
function updateCompareCount() {
    const compareItems = JSON.parse(localStorage.getItem('compare')) || [];
    const compareCountElements = document.querySelectorAll('.compare-btn .count');
    
    compareCountElements.forEach(element => {
        element.textContent = compareItems.length;
    });
}

function showAddToCartAnimation(button) {
    const originalText = button.textContent;
    button.textContent = 'اضافه شد!';
    button.style.background = '#4caf50';
    
    setTimeout(() => {
        button.textContent = originalText;
        button.style.background = '';
    }, 1500);
}

// Navigation Functions
function initializeNavigation() {
    const sections = document.querySelectorAll('section');
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('.nav');
    
    // Mobile menu toggle
    if (mobileMenuToggle && nav) {
        mobileMenuToggle.addEventListener('click', function() {
            nav.classList.toggle('active');
            const icon = this.querySelector('i');
            if (nav.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
        
        // Close mobile menu when clicking on nav links
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                nav.classList.remove('active');
                const icon = mobileMenuToggle.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            });
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!nav.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                nav.classList.remove('active');
                const icon = mobileMenuToggle.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
    
    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Only handle internal links (starting with #)
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    smoothScrollTo(targetElement);
                    
                    // Update active nav link
                    navLinks.forEach(navLink => navLink.classList.remove('active'));
                    this.classList.add('active');
                }
            }
        });
    });
    
    // Update active nav link on scroll
    window.addEventListener('scroll', function() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
    
    // Hero buttons
    const heroButtons = document.querySelectorAll('.hero-buttons .btn');
    heroButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            if (this.textContent.includes('محصولات')) {
                smoothScrollTo(document.querySelector('#products'));
            } else if (this.textContent.includes('درباره')) {
                smoothScrollTo(document.querySelector('#about'));
            }
        });
    });
    
    // Category buttons
    const categoryButtons = document.querySelectorAll('.category-card .btn');
    categoryButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            smoothScrollTo(document.querySelector('#products'));
            showNotification('در حال بارگذاری محصولات...', 'info');
        });
    });
}

function smoothScrollTo(element) {
    const headerHeight = document.querySelector('.header').offsetHeight;
    const targetPosition = element.offsetTop - headerHeight;
    
    window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
    });
}

// Search Functions
function initializeSearch() {
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        if (searchTerm.length > 2) {
            performSearch(searchTerm);
        }
    });
    
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            const searchTerm = this.value.toLowerCase();
            if (searchTerm.length > 0) {
                performSearch(searchTerm);
                smoothScrollTo(document.querySelector('#products'));
            }
        }
    });
}

function performSearch(searchTerm) {
    const productCards = document.querySelectorAll('.product-card');
    let foundProducts = 0;
    
    productCards.forEach(card => {
        const productName = card.querySelector('h3').textContent.toLowerCase();
        const productBrand = card.querySelector('.product-brand').textContent.toLowerCase();
        
        if (productName.includes(searchTerm) || productBrand.includes(searchTerm)) {
            card.style.display = 'block';
            card.classList.add('search-highlight');
            foundProducts++;
        } else {
            card.style.display = 'none';
            card.classList.remove('search-highlight');
        }
    });
    
    if (foundProducts === 0) {
        showNotification('محصولی با این نام یافت نشد!', 'warning');
    } else {
        showNotification(`${foundProducts} محصول یافت شد`, 'success');
    }
    
    // Reset search after 5 seconds
    setTimeout(() => {
        resetSearch();
    }, 5000);
}

function resetSearch() {
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        card.style.display = 'block';
        card.classList.remove('search-highlight');
    });
}

// Animation Functions
function initializeAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animateElements = document.querySelectorAll('.category-card, .product-card, .feature');
    animateElements.forEach(el => {
        observer.observe(el);
    });
    
    // Add hover effects to product cards
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        font-family: 'Vazir', sans-serif;
        font-weight: 500;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

function getNotificationColor(type) {
    switch(type) {
        case 'success': return '#4caf50';
        case 'warning': return '#ff9800';
        case 'error': return '#f44336';
        default: return '#2196f3';
    }
}



// Header scroll effect
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(255, 255, 255, 0.95)';
        header.style.backdropFilter = 'blur(10px)';
    } else {
        header.style.background = '#ffffff';
        header.style.backdropFilter = 'none';
    }
});

// Mobile menu toggle (for future mobile optimization)
function toggleMobileMenu() {
    const nav = document.querySelector('.nav');
    nav.classList.toggle('mobile-active');
}

// Product rating interaction
document.querySelectorAll('.product-rating').forEach(rating => {
    rating.addEventListener('click', function() {
        showNotification('امتیاز شما ثبت شد!', 'success');
    });
});

// Social media links
document.querySelectorAll('.social-links a').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        showNotification('در حال انتقال به شبکه اجتماعی...', 'info');
    });
});

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    .cart-bounce {
        animation: cartBounce 0.3s ease;
    }
    
    @keyframes cartBounce {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.2); }
    }
    
    .search-highlight {
        border: 2px solid var(--primary-pink) !important;
        box-shadow: 0 0 15px rgba(248, 181, 196, 0.5) !important;
    }
    
    .animate-in {
        animation: slideInUp 0.6s ease forwards;
    }
    
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .product-card {
        transition: all 0.3s ease;
    }
    
    @media (max-width: 768px) {
        .nav.mobile-active {
            display: flex;
            flex-direction: column;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            padding: 20px;
        }
    }
`;
document.head.appendChild(style);

// User Authentication Management
function initializeUserAuth() {
    updateUserMenu();
}

function updateUserMenu() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const userMenu = document.querySelector('.user-menu');
    
    if (!userMenu) return;
    
    if (currentUser) {
        // User is logged in
        userMenu.innerHTML = `
            <i class="fas fa-user"></i>
            <div class="dropdown">
                <div class="user-info">
                    <span class="user-name">${currentUser.name}</span>
                    <span class="user-level">سطح ${currentUser.level}</span>
                </div>
                <a href="dashboard.html">حساب کاربری</a>
                ${currentUser.role === 'admin' ? '<a href="admin-dashboard.html">پنل مدیریت</a>' : ''}
                <a href="#" onclick="logout()">خروج</a>
            </div>
        `;
    } else {
        // User is not logged in
        userMenu.innerHTML = `
            <i class="fas fa-user"></i>
            <div class="dropdown">
                <a href="login.html">ورود</a>
                <a href="login.html">ثبت‌نام</a>
                <a href="dashboard.html">حساب کاربری</a>
            </div>
        `;
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    alert('با موفقیت خارج شدید');
    updateUserMenu();
    window.location.href = 'index.html';
}

// Create admin user if not exists
function createAdminUser() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if admin already exists
    if (!users.find(u => u.role === 'admin')) {
        const adminUser = {
            id: 1,
            name: 'مدیر سیستم',
            email: 'admin',
            phone: '',
            password: 'admin123',
            role: 'admin',
            level: 999,
            registrationDate: new Date().toISOString(),
            orders: [],
            wishlist: []
        };
        
        users.push(adminUser);
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Initialize admin user on page load
createAdminUser();

// Initialize quiz scroll button functionality
function initializeQuizScrollButton() {
    const quizScrollBtn = document.querySelector('.quiz-scroll-btn');
    if (quizScrollBtn) {
        quizScrollBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // بررسی اینکه آیا در صفحه اصلی هستیم یا خیر
            const currentPage = window.location.pathname;
            const isHomePage = currentPage === '/' || currentPage.endsWith('/index.html') || currentPage === '/index.html';
            
            if (isHomePage) {
                // اگر در صفحه اصلی هستیم، مستقیماً به کوییز اسکرول کنیم
                const quizSection = document.getElementById('quiz');
                if (quizSection) {
                    smoothScrollTo(quizSection);
                }
            } else {
                // اگر در صفحه دیگری هستیم، ابتدا به صفحه اصلی برویم و سپس به کوییز اسکرول کنیم
                window.location.href = 'index.html#quiz';
            }
        });
    }
}

// تابع بررسی hash برای اسکرول خودکار به کوییز
function checkForQuizHash() {
    // بررسی اینکه آیا URL شامل #quiz است
    if (window.location.hash === '#quiz') {
        // کمی تاخیر برای اطمینان از لود کامل صفحه
        setTimeout(function() {
            const quizSection = document.getElementById('quiz');
            if (quizSection) {
                smoothScrollTo(quizSection);
            }
        }, 500);
    }
}