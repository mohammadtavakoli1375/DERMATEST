// Admin Dashboard Management System
class AdminDashboard {
    constructor() {
        try {
            this.products = JSON.parse(localStorage.getItem('products')) || [];
        } catch (error) {
            console.error('Error loading products:', error);
            this.products = [];
        }
        
        try {
            this.orders = JSON.parse(localStorage.getItem('orders')) || [];
        } catch (error) {
            console.error('Error loading orders:', error);
            this.orders = [];
        }
        
        try {
            this.customers = JSON.parse(localStorage.getItem('customers')) || [];
        } catch (error) {
            console.error('Error loading customers:', error);
            this.customers = [];
        }
        
        try {
            this.settings = JSON.parse(localStorage.getItem('settings')) || {};
        } catch (error) {
            console.error('Error loading settings:', error);
            this.settings = {};
        }
        
        // Sync registered users with customers
        this.syncUsersWithCustomers();
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.updateStats();
        this.renderTables();
        
        // Listen for new user registrations
        this.listenForUserUpdates();
    }
    

    
    bindEvents() {
        // Remove existing event listeners to prevent duplicates
        if (this.boundClickHandler) {
            document.removeEventListener('click', this.boundClickHandler);
        }
        
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });
        
        // Create bound handler to allow removal later - removed duplicate
        
        // Add customer management to boundClickHandler
        this.boundClickHandler = (e) => {
            // Product management
            if (e.target.matches('[data-action="add-product"]')) {
                this.showAddProductForm();
            }
            if (e.target.matches('[data-action="save-product"]')) {
                this.saveProduct(e);
            }
            if (e.target.matches('[data-action="cancel-product"]')) {
                this.hideAddProductForm();
            }
            if (e.target.matches('[data-action="edit-product"]')) {
                this.editProduct(e.target.dataset.id);
            }
            if (e.target.matches('[data-action="delete-product"]')) {
                this.deleteProduct(e.target.dataset.id);
            }
            // Image upload handling
            if (e.target.closest('.image-upload')) {
                const fileInput = e.target.closest('.image-upload').querySelector('input[type="file"]');
                fileInput.click();
            }
            if (e.target.matches('[data-action="export-products"]')) {
                this.exportData('products');
            }
            if (e.target.matches('[data-action="save-stock"]')) {
                this.saveStockUpdate(e.target.dataset.id);
            }
            // Customer management
            if (e.target.matches('[data-action="add-customer"]')) {
                this.showAddCustomerForm();
            }
            if (e.target.matches('[data-action="save-customer"]')) {
                this.saveCustomer(e);
            }
            if (e.target.matches('[data-action="cancel-customer"]')) {
                this.hideAddCustomerForm();
            }
            if (e.target.matches('[data-action="edit-customer"]')) {
                this.editCustomer(e.target.dataset.id);
            }
            if (e.target.matches('[data-action="delete-customer"]')) {
                this.deleteCustomer(e.target.dataset.id);
            }
            // Media management
            if (e.target.matches('[data-action="upload-media"]')) {
                if (typeof mediaManager !== 'undefined') {
                    mediaManager.showUploadArea();
                }
            }
            if (e.target.matches('[data-action="create-folder"]')) {
                // Future implementation for folder creation
                this.showNotification('قابلیت ایجاد پوشه در نسخه آینده اضافه خواهد شد', 'info');
            }
            if (e.target.matches('[data-view]')) {
                if (typeof mediaManager !== 'undefined') {
                    mediaManager.changeView(e.target.dataset.view);
                }
            }
            if (e.target.matches('[data-action="export-customers"]')) {
                this.exportData('customers');
            }
        };
        
        // Order management
        this.boundChangeHandler = (e) => {
            if (e.target.matches('[data-filter="orders"]')) {
                this.filterOrders(e.target.value);
            }
            if (e.target.matches('#customer-filter')) {
                this.filterCustomers(e.target.value);
            }
        };
        
        // Add the click event listener
        document.addEventListener('click', this.boundClickHandler);
        
        // Remove existing input and change event listeners
        if (this.boundInputHandler) {
            document.removeEventListener('input', this.boundInputHandler);
        }
        if (this.boundChangeHandler) {
            document.removeEventListener('change', this.boundChangeHandler);
        }
        
        // Add the change event listener
        document.addEventListener('change', this.boundChangeHandler);
        
        // Add image upload event listener
        const imageInput = document.querySelector('.image-upload input[type="file"]');
        if (imageInput) {
            imageInput.removeEventListener('change', this.handleImageUpload.bind(this));
            imageInput.addEventListener('change', this.handleImageUpload.bind(this));
        }
        
        // Search functionality
        this.boundInputHandler = (e) => {
            if (e.target.matches('#product-search')) {
                this.searchProducts(e.target.value);
            }
            if (e.target.matches('#customer-search')) {
                this.searchCustomers(e.target.value);
            }
            if (e.target.matches('#media-search')) {
                if (typeof mediaManager !== 'undefined') {
                    mediaManager.searchFiles(e.target.value);
                }
            }
        };
        document.addEventListener('input', this.boundInputHandler);
        
        // Filter functionality
        this.boundChangeHandler = (e) => {
            if (e.target.matches('#customer-filter')) {
                this.filterCustomers(e.target.value);
            }
            if (e.target.matches('#media-filter')) {
                if (typeof mediaManager !== 'undefined') {
                    mediaManager.filterFiles(e.target.value);
                }
            }
        };
        document.addEventListener('change', this.boundChangeHandler);
    }
    
    handleNavigation(e) {
        e.preventDefault();
        
        // Remove active class from all links and sections
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
        
        // Add active class to clicked link
        e.target.classList.add('active');
        
        // Show corresponding section
        const sectionId = e.target.getAttribute('data-section');
        document.getElementById(sectionId).classList.add('active');
        
        // Update content based on section
        this.updateSectionContent(sectionId);
    }
    
    updateSectionContent(sectionId) {
        switch(sectionId) {
            case 'products':
                this.renderProductsTable();
                break;
            case 'orders':
                this.renderOrdersTable();
                break;
            case 'customers':
                this.renderCustomersTable();
                this.updateCustomerStats();
                break;
            case 'inventory':
                this.renderInventoryTable();
                break;
            case 'analytics':
                this.renderAnalytics();
                break;
            case 'media':
                // Initialize media manager if not already done
                if (typeof mediaManager !== 'undefined') {
                    mediaManager.loadMediaFiles();
                }
                break;
        }
    }
    
    // Product Management
    showAddProductForm() {
        const form = document.getElementById('add-product-form');
        if (form) {
            form.style.display = 'block';
        }
    }
    
    hideAddProductForm() {
        const form = document.getElementById('add-product-form');
        if (form) {
            form.style.display = 'none';
            if (typeof form.reset === 'function') {
                form.reset();
            }
            // Reset image preview
            const imageUpload = form.querySelector('.image-upload');
            if (imageUpload) {
                imageUpload.innerHTML = `
                    <i class="fas fa-cloud-upload-alt"></i>
                    <p>تصویر محصول را اینجا بکشید یا کلیک کنید</p>
                    <input type="file" accept="image/*" style="display: none;">
                `;
                // Re-add event listener
                const newImageInput = imageUpload.querySelector('input[type="file"]');
                if (newImageInput) {
                    newImageInput.addEventListener('change', this.handleImageUpload.bind(this));
                }
            }
        }
    }
    
    handleImageUpload(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const imageUpload = e.target.closest('.image-upload');
                if (!imageUpload) return;
                const safeHtml = `
                    <img src="${event.target.result}" loading="lazy" style="max-width: 100%; max-height: 200px; border-radius: 8px;">
                    <p style="margin-top: 10px; font-size: 0.9rem; color: #666;">${sanitizeHTML(file.name)}</p>
                    <button type="button" class="btn-admin btn-secondary" onclick="this.closest('.image-upload').querySelector('input').click()" style="margin-top: 10px;">تغییر تصویر</button>
                    <input type="file" accept="image/*" style="display: none;">
                `;
                safeSetInnerHTML(imageUpload, safeHtml);
                // Store the image data
                imageUpload.dataset.imageData = event.target.result;
                // Re-add event listener to new input
                const newInput = imageUpload.querySelector('input[type="file"]');
                if (newInput) {
                    newInput.addEventListener('change', this.handleImageUpload.bind(this));
                }
            };
            reader.readAsDataURL(file);
         }
     }
     
     saveProduct(e) {
        e.preventDefault();
        
        const form = e.target.closest('form');
        const formData = new FormData(form);
        const editId = e.target.dataset.editId;
        
        // Get uploaded image data
        const imageUpload = form.querySelector('.image-upload');
        const imageData = imageUpload?.dataset.imageData || '🧴';
        
        const productData = {
            name: formData.get('name') || '',
            brand: formData.get('brand') || '',
            category: formData.get('category') || '',
            price: parseInt(formData.get('price')) || 0,
            originalPrice: formData.get('originalPrice') ? parseInt(formData.get('originalPrice')) : null,
            stock: parseInt(formData.get('stock')) || 0,
            description: formData.get('description') || '',
            status: (parseInt(formData.get('stock')) || 0) > 10 ? 'active' : 'low_stock',
            image: imageData,
            skinType: formData.get('skinType') || 'همه انواع پوست',
            rating: formData.get('rating') ? parseFloat(formData.get('rating')) : null,
            reviews: 0
        };
        
        if (editId) {
            // Update existing product
            const productIndex = this.products.findIndex(p => p.id == editId);
            if (productIndex !== -1) {
                this.products[productIndex] = { ...this.products[productIndex], ...productData };
                this.showNotification('محصول با موفقیت به‌روزرسانی شد', 'success');
            }
        } else {
            // Add new product
            const newProduct = {
                id: Date.now(),
                ...productData
            };
            this.products.push(newProduct);
            this.showNotification('محصول با موفقیت اضافه شد', 'success');
        }
        
        this.saveProducts();
        this.renderProductsTable();
        this.updateStats();
        
        // Reset form
        this.hideAddProductForm();
        
        // Reset form title and button
        const formTitle = document.querySelector('#add-product-form h3');
        const saveButton = document.querySelector('[data-action="save-product"]');
        
        if (formTitle) formTitle.textContent = 'افزودن محصول جدید';
        if (saveButton) {
            saveButton.textContent = 'ذخیره محصول';
            delete saveButton.dataset.editId;
        }
    }
    
    editProduct(id) {
        const product = this.products.find(p => p.id == id);
        if (product) {
            // Show form
            this.showAddProductForm();
            
            // Fill form with product data
            document.getElementById('product-name').value = product.name;
            document.getElementById('product-brand').value = product.brand || '';
            document.getElementById('product-category').value = product.category;
            document.getElementById('product-skin-type').value = product.skinType || 'همه انواع پوست';
            document.getElementById('product-price').value = product.price;
            document.getElementById('product-original-price').value = product.originalPrice || '';
            document.getElementById('product-stock').value = product.stock;
            document.getElementById('product-rating').value = product.rating || '';
            document.getElementById('product-description').value = product.description;
            
            // Change form title and button text
            const formTitle = document.querySelector('#add-product-form h3');
            const saveButton = document.querySelector('[data-action="save-product"]');
            
            if (formTitle) formTitle.textContent = 'ویرایش محصول';
            if (saveButton) {
                saveButton.textContent = 'به‌روزرسانی محصول';
                saveButton.dataset.editId = id;
            }
        }
    }
    
    deleteProduct(id) {
        const product = this.products.find(p => p.id == id);
        if (!product) return;
        
        const confirmDelete = confirm(`آیا از حذف محصول "${product.name}" اطمینان دارید؟\nاین عمل قابل بازگشت نیست.`);
        
        if (confirmDelete) {
            this.products = this.products.filter(p => p.id != id);
            this.saveProducts();
            this.renderProductsTable();
            this.updateStats();
            this.showNotification('محصول با موفقیت حذف شد', 'success');
        }
    }
    
    // Customer Management
    showAddCustomerForm() {
        const form = document.getElementById('add-customer-form');
        if (form) {
            form.style.display = 'block';
            document.getElementById('customer-form-title').textContent = 'افزودن مشتری جدید';
            document.getElementById('save-customer-btn').textContent = 'ذخیره مشتری';
            document.getElementById('save-customer-btn').removeAttribute('data-edit-id');
        }
    }
    
    hideAddCustomerForm() {
        const form = document.getElementById('add-customer-form');
        if (form) {
            form.style.display = 'none';
            form.querySelector('form').reset();
        }
    }
    
    saveCustomer(e) {
        e.preventDefault();
        
        const form = e.target.closest('form');
        const formData = new FormData(form);
        const editId = e.target.dataset.editId;
        
        const customerData = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            level: parseInt(formData.get('level')) || 0,
            birthdate: formData.get('birthdate') || null,
            gender: formData.get('gender') || null,
            skinType: formData.get('skinType') || null,
            address: formData.get('address') || '',
            notes: formData.get('notes') || '',
            status: 'active',
            totalOrders: 0,
            totalSpent: 0,
            lastOrderDate: null,
            isVip: false
        };
        
        // Validation
        if (!customerData.name || !customerData.email || !customerData.phone) {
            this.showNotification('لطفاً تمام فیلدهای ضروری را پر کنید', 'error');
            return;
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(customerData.email)) {
            this.showNotification('فرمت ایمیل صحیح نیست', 'error');
            return;
        }
        
        if (editId) {
            // Update existing customer
            const customerIndex = this.customers.findIndex(c => c.id == editId);
            if (customerIndex !== -1) {
                // Preserve existing data
                customerData.id = parseInt(editId);
                customerData.joinDate = this.customers[customerIndex].joinDate;
                customerData.totalOrders = this.customers[customerIndex].totalOrders;
                customerData.totalSpent = this.customers[customerIndex].totalSpent;
                customerData.lastOrderDate = this.customers[customerIndex].lastOrderDate;
                customerData.isVip = this.customers[customerIndex].isVip;
                
                this.customers[customerIndex] = customerData;
                this.showNotification('اطلاعات مشتری با موفقیت به‌روزرسانی شد', 'success');
            }
        } else {
            // Add new customer
            customerData.id = Date.now();
            customerData.joinDate = new Date().toISOString().split('T')[0];
            this.customers.push(customerData);
            this.showNotification('مشتری جدید با موفقیت اضافه شد', 'success');
        }
        
        this.saveCustomers();
        this.renderCustomersTable();
        this.updateCustomerStats();
        this.hideAddCustomerForm();
        
        // Reset form title and button
        document.getElementById('customer-form-title').textContent = 'افزودن مشتری جدید';
        document.getElementById('save-customer-btn').textContent = 'ذخیره مشتری';
    }
    
    editCustomer(id) {
        const customer = this.customers.find(c => c.id == id);
        if (customer) {
            // Show form
            this.showAddCustomerForm();
            
            // Fill form with customer data
            document.getElementById('customer-name').value = customer.name || '';
            document.getElementById('customer-email').value = customer.email || '';
            document.getElementById('customer-phone').value = customer.phone || '';
            document.getElementById('customer-level').value = customer.level || 0;
            document.getElementById('customer-birthdate').value = customer.birthdate || '';
            document.getElementById('customer-gender').value = customer.gender || '';
            document.getElementById('customer-skin-type').value = customer.skinType || '';
            document.getElementById('customer-address').value = customer.address || '';
            document.getElementById('customer-notes').value = customer.notes || '';
            
            // Update form title and button
            document.getElementById('customer-form-title').textContent = 'ویرایش مشتری';
            document.getElementById('save-customer-btn').textContent = 'به‌روزرسانی مشتری';
            document.getElementById('save-customer-btn').setAttribute('data-edit-id', id);
        }
    }
    
    deleteCustomer(id) {
        const customer = this.customers.find(c => c.id == id);
        if (!customer) return;
        
        const confirmDelete = confirm(`آیا از حذف مشتری "${customer.name}" اطمینان دارید؟\nاین عمل قابل بازگشت نیست.`);
        
        if (confirmDelete) {
            this.customers = this.customers.filter(c => c.id != id);
            this.saveCustomers();
            this.renderCustomersTable();
            this.updateCustomerStats();
            this.showNotification('مشتری با موفقیت حذف شد', 'success');
        }
    }
    
    // Order Management
    filterOrders(status) {
        let filteredOrders = this.orders;
        if (status !== 'all') {
            filteredOrders = this.orders.filter(order => order.status === status);
        }
        this.renderOrdersTable(filteredOrders);
    }
    
    updateOrderStatus(orderId, newStatus) {
        const order = this.orders.find(o => o.id == orderId);
        if (order) {
            order.status = newStatus;
            this.saveOrders();
            this.renderOrdersTable();
            this.showNotification('وضعیت سفارش به‌روزرسانی شد', 'success');
        }
    }
    
    // Rendering Methods
    renderProductsTable(products = null) {
        const tbody = document.querySelector('#products .data-table tbody');
        if (!tbody) return;
        
        const productsToRender = products || this.products;
        
        tbody.innerHTML = productsToRender.map(product => `
            <tr>
                <td>${product.id}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="width: 40px; height: 40px; border-radius: 8px; overflow: hidden; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; background: #f8f9fa;">
                            ${product.image && product.image !== '🧴' ? 
                                `<img src="${product.image}" alt="${product.name || 'محصول'}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover;">` : 
                                `<span style="font-size: 20px;">${product.image || '🧴'}</span>`
                            }
                        </div>
                        <span>${product.name || 'محصول بدون نام'}</span>
                    </div>
                </td>
                <td>${product.brand || 'نامشخص'}</td>
                <td>${product.category || 'نامشخص'}</td>
                <td>${(product.price || 0).toLocaleString('fa-IR')} تومان</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 5px;">
                        <input type="number" value="${product.stock || 0}" min="0" 
                               style="width: 60px; padding: 2px 5px; border: 1px solid #ddd; border-radius: 4px;"
                               data-action="update-stock" data-id="${product.id}">
                        <button class="btn-admin btn-sm btn-success" data-action="save-stock" data-id="${product.id}" title="ذخیره موجودی">
                            <i class="fas fa-check"></i>
                        </button>
                    </div>
                </td>
                <td>${product.rating ? product.rating + '/5' : 'بدون امتیاز'}</td>
                <td>
                    <span class="status-badge ${this.getStatusClass(product.status)}">
                        ${this.getStatusText(product.status)}
                    </span>
                </td>
                <td>
                    <button class="btn-admin btn-secondary" data-action="edit-product" data-id="${product.id}">ویرایش</button>
                    <button class="btn-admin btn-secondary" data-action="delete-product" data-id="${product.id}">حذف</button>
                </td>
            </tr>
        `).join('');
    }
    
    renderOrdersTable(orders = this.orders) {
        const tbody = document.querySelector('#orders .data-table tbody');
        if (!tbody) return;
        
        tbody.innerHTML = orders.map(order => {
            const productsList = order.products.map(p => 
                `${p.name} (${p.quantity}x)`
            ).join(', ');
            
            return `
                <tr>
                    <td>#${order.id}</td>
                    <td>${order.customer}</td>
                    <td>${productsList}</td>
                    <td>${order.date}</td>
                    <td>${order.total.toLocaleString('fa-IR')} تومان</td>
                    <td>
                        <span class="status-badge ${this.getStatusClass(order.paymentStatus)}">
                            ${order.paymentStatus === 'paid' ? 'پرداخت شده' : 'پرداخت نشده'}
                        </span>
                    </td>
                    <td>
                        <span class="status-badge ${this.getStatusClass(order.status)}">
                            ${this.getStatusText(order.status)}
                        </span>
                    </td>
                    <td>
                        <select onchange="adminDashboard.updateOrderStatus(${order.id}, this.value)">
                            <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>در انتظار</option>
                            <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>در حال پردازش</option>
                            <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>ارسال شده</option>
                            <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>تکمیل شده</option>
                            <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>لغو شده</option>
                        </select>
                    </td>
                </tr>
            `;
        }).join('');
    }
    
    renderInventoryTable() {
        const lowStockProducts = this.products.filter(p => p.stock < 20);
        const tbody = document.querySelector('#inventory .data-table tbody');
        if (!tbody) return;
        
        tbody.innerHTML = lowStockProducts.map(product => `
            <tr>
                <td>${product.name}</td>
                <td>${product.stock}</td>
                <td>20</td>
                <td>
                    <span class="status-badge status-pending">کم موجود</span>
                </td>
                <td>
                    <button class="btn-admin btn-primary">تامین موجودی</button>
                </td>
            </tr>
        `).join('');
    }
    
    renderCustomersTable(customers = null) {
        const customersToRender = customers || this.customers;
        const tbody = document.querySelector('#customers-table tbody');
        if (!tbody) return;
        
        tbody.innerHTML = customersToRender.map(customer => `
            <tr>
                <td>${customer.id}</td>
                <td>${customer.name}</td>
                <td>${customer.email}</td>
                <td>${customer.phone}</td>
                <td>
                    <span class="level-badge level-${customer.level || 0}">
                        ${(customer.level || 0) === 0 ? 'مشتری دوره گرد' : `سطح ${customer.level}`}
                    </span>
                </td>
                <td>${customer.joinDate}</td>
                <td>${customer.totalOrders}</td>
                <td>${customer.totalSpent.toLocaleString()} تومان</td>
                <td>
                    <span class="status-badge ${this.getCustomerStatusClass(customer.status)}">
                        ${this.getCustomerStatusText(customer.status)}
                    </span>
                    ${customer.isVip ? '<span class="vip-badge">VIP</span>' : ''}
                </td>
                <td>
                    <button class="btn-admin btn-sm btn-primary" data-action="edit-customer" data-id="${customer.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-admin btn-sm btn-danger" data-action="delete-customer" data-id="${customer.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
    
    updateCustomerStats() {
        const totalCustomers = this.customers.length;
        const activeCustomers = 0; // Set to 0 as requested
        const transitionalCustomers = this.customers.filter(c => (c.level || 0) === 0).length;
        const vipCustomers = this.customers.filter(c => c.isVip).length;
        
        // Calculate new customers this month
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format
        const newCustomers = this.customers.filter(c => 
            c.joinDate && c.joinDate.startsWith(currentMonth)
        ).length;
        
        // Update stats in DOM
        const totalElement = document.getElementById('total-customers');
        const activeElement = document.getElementById('active-customers');
        const transitionalElement = document.getElementById('transitional-customers');
        const newElement = document.getElementById('new-customers');
        const vipElement = document.getElementById('vip-customers');
        
        if (totalElement) totalElement.textContent = totalCustomers;
        if (activeElement) activeElement.textContent = activeCustomers;
        if (transitionalElement) transitionalElement.textContent = transitionalCustomers;
        if (newElement) newElement.textContent = newCustomers;
        if (vipElement) vipElement.textContent = vipCustomers;
    }
    
    searchCustomers(query) {
        if (!query.trim()) {
            this.renderCustomersTable();
            return;
        }
        
        const filteredCustomers = this.customers.filter(customer => 
            customer.name.toLowerCase().includes(query.toLowerCase()) ||
            customer.email.toLowerCase().includes(query.toLowerCase()) ||
            customer.phone.includes(query)
        );
        
        this.renderCustomersTable(filteredCustomers);
    }
    
    filterCustomers(status) {
        let filteredCustomers = this.customers;
        
        switch(status) {
            case 'active':
                filteredCustomers = this.customers.filter(c => c.status === 'active');
                break;
            case 'inactive':
                filteredCustomers = this.customers.filter(c => c.status === 'inactive');
                break;
            case 'vip':
                filteredCustomers = this.customers.filter(c => c.isVip);
                break;
            default:
                filteredCustomers = this.customers;
        }
        
        this.renderCustomersTable(filteredCustomers);
    }
    
    getCustomerStatusClass(status) {
        switch(status) {
            case 'active': return 'status-completed';
            case 'inactive': return 'status-cancelled';
            default: return 'status-pending';
        }
    }
    
    getCustomerStatusText(status) {
        switch(status) {
            case 'active': return 'فعال';
            case 'inactive': return 'غیرفعال';
            default: return 'نامشخص';
        }
    }
    
    renderAnalytics() {
        // Calculate analytics
        const totalSales = this.orders.reduce((sum, order) => sum + order.total, 0);
        const totalOrders = this.orders.length;
        const avgOrder = totalOrders > 0 ? totalSales / totalOrders : 0;
        
        // Update analytics display
        const salesElement = document.querySelector('#analytics .stat-card.sales .stat-number');
        const ordersElement = document.querySelector('#analytics .stat-card.orders .stat-number');
        const avgElement = document.querySelector('#analytics .stat-card.customers .stat-number');
        
        if (salesElement) salesElement.textContent = totalSales.toLocaleString('fa-IR');
        if (ordersElement) ordersElement.textContent = totalOrders.toLocaleString('fa-IR');
        if (avgElement) avgElement.textContent = Math.round(avgOrder).toLocaleString('fa-IR');
    }
    
    updateStats() {
        const totalProducts = this.products.length;
        const totalOrders = this.orders.filter(o => o.status === 'pending').length;
        const totalSales = this.orders.reduce((sum, order) => sum + order.total, 0);
        const totalCustomers = new Set(this.orders.map(o => o.customer)).size;
        
        // Update dashboard stats
        const statsElements = {
            products: document.querySelector('#dashboard .stat-card.products .stat-number'),
            orders: document.querySelector('#dashboard .stat-card.orders .stat-number'),
            sales: document.querySelector('#dashboard .stat-card.sales .stat-number'),
            customers: document.querySelector('#dashboard .stat-card.customers .stat-number')
        };
        
        if (statsElements.products) statsElements.products.textContent = totalProducts;
        if (statsElements.orders) statsElements.orders.textContent = totalOrders;
        if (statsElements.sales) statsElements.sales.textContent = totalSales.toLocaleString('fa-IR');
        if (statsElements.customers) statsElements.customers.textContent = totalCustomers;
    }
    
    renderTables() {
        this.renderProductsTable();
        this.renderOrdersTable();
        this.renderCustomersTable();
        this.renderInventoryTable();
        this.updateCustomerStats();
    }
    
    // Utility Methods
    getStatusClass(status) {
        const statusClasses = {
            'active': 'status-active',
            'inactive': 'status-inactive',
            'pending': 'status-pending',
            'completed': 'status-active',
            'low_stock': 'status-pending',
            'paid': 'status-active'
        };
        return statusClasses[status] || 'status-pending';
    }
    
    getStatusText(status) {
        const statusTexts = {
            'active': 'فعال',
            'inactive': 'غیرفعال',
            'pending': 'در انتظار',
            'completed': 'تکمیل شده',
            'low_stock': 'کم موجود'
        };
        return statusTexts[status] || status;
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        const safeHtml = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check' : 'info'}-circle"></i>
                <span>${sanitizeHTML(message)}</span>
            </div>
        `;
        safeSetInnerHTML(notification, safeHtml);
        
        // Add notification styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#d4edda' : '#d1ecf1'};
            color: ${type === 'success' ? '#155724' : '#0c5460'};
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
    
    // Data Persistence
    saveProducts() {
        try {
            localStorage.setItem('products', JSON.stringify(this.products));
        } catch (error) {
            if (error.name === 'QuotaExceededError') {
                alert('فضای ذخیره‌سازی پر شده است. لطفاً برخی از محصولات قدیمی را حذف کنید یا تصاویر کوچک‌تری استفاده کنید.');
                console.error('localStorage quota exceeded:', error);
            } else {
                console.error('Error saving products:', error);
            }
        }
    }
    
    saveOrders() {
        try {
            localStorage.setItem('orders', JSON.stringify(this.orders));
        } catch (error) {
            if (error.name === 'QuotaExceededError') {
                alert('فضای ذخیره‌سازی پر شده است. لطفاً برخی از سفارشات قدیمی را حذف کنید.');
                console.error('localStorage quota exceeded:', error);
            } else {
                console.error('Error saving orders:', error);
            }
        }
    }
    
    saveCustomers() {
        localStorage.setItem('customers', JSON.stringify(this.customers));
    }
    
    saveSettings() {
        localStorage.setItem('settings', JSON.stringify(this.settings));
    }
    
    // Sync registered users with customers list
    syncUsersWithCustomers() {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        
        // Filter only customer users (not admin)
        const customerUsers = users.filter(user => user.role === 'customer');
        
        customerUsers.forEach(user => {
            // Check if user already exists in customers list
            const existingCustomer = this.customers.find(customer => customer.email === user.email);
            
            if (!existingCustomer) {
                // Add new user as level 0 customer
                const newCustomer = {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone || '',
                    joinDate: user.registrationDate ? user.registrationDate.split('T')[0] : new Date().toISOString().split('T')[0],
                    totalOrders: user.orders ? user.orders.length : 0,
                    totalSpent: 0,
                    lastOrderDate: null,
                    status: 'active',
                    isVip: false,
                    level: user.level || 0,
                    birthdate: user.birthdate || null,
                    gender: user.gender || null,
                    skinType: user.skinType || null,
                    address: user.address || '',
                    notes: `${(user.level || 0) === 0 ? 'مشتری دوره گرد' : `مشتری سطح ${user.level}`} - ثبت‌نام شده از سایت`
                };
                
                this.customers.push(newCustomer);
            } else {
                // Update existing customer's level if it has changed
                if (existingCustomer.level !== user.level) {
                    existingCustomer.level = user.level || 0;
                    existingCustomer.notes = `${(user.level || 0) === 0 ? 'مشتری دوره گرد' : `مشتری سطح ${user.level}`} - ثبت‌نام شده از سایت`;
                }
            }
        });
        
        // Save updated customers list
        this.saveCustomers();
    }
    
    // Listen for user registration updates
    listenForUserUpdates() {
        // Check for new users every 5 seconds
        setInterval(() => {
            this.syncUsersWithCustomers();
            this.renderCustomersTable();
            this.updateCustomerStats();
        }, 5000);
        
        // Also listen for localStorage changes
        window.addEventListener('storage', (e) => {
            if (e.key === 'users') {
                this.syncUsersWithCustomers();
                this.renderCustomersTable();
                this.updateCustomerStats();
            }
        });
    }
    
    // Export/Import functionality
    exportData(type) {
        let data;
        let filename;
        
        switch(type) {
            case 'products':
                data = this.products;
                filename = 'products.json';
                break;
            case 'orders':
                data = this.orders;
                filename = 'orders.json';
                break;
            case 'customers':
                data = this.customers;
                filename = 'customers.json';
                break;
            default:
                return;
        }
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }
    
    // Search functionality
    searchProducts(query) {
        if (!query.trim()) {
            this.renderProductsTable();
            return;
        }
        
        const filteredProducts = this.products.filter(product => 
            product.name.toLowerCase().includes(query.toLowerCase()) || 
            product.category.toLowerCase().includes(query.toLowerCase()) ||
            (product.brand && product.brand.toLowerCase().includes(query.toLowerCase()))
        );
        this.renderProductsTable(filteredProducts);
    }
    
    // Stock management
    saveStockUpdate(productId) {
        const stockInput = document.querySelector(`[data-action="update-stock"][data-id="${productId}"]`);
        if (!stockInput) return;
        
        const newStock = parseInt(stockInput.value);
        if (isNaN(newStock) || newStock < 0) {
            this.showNotification('مقدار موجودی نامعتبر است', 'error');
            return;
        }
        
        const productIndex = this.products.findIndex(p => p.id == productId);
        if (productIndex !== -1) {
            this.products[productIndex].stock = newStock;
            this.products[productIndex].status = newStock > 10 ? 'active' : 'low_stock';
            
            this.saveProducts();
            this.renderProductsTable();
            this.updateStats();
            
            this.showNotification('موجودی با موفقیت به‌روزرسانی شد', 'success');
        }
    }
    
    // Inventory management
    updateStock(productId, newStock) {
        const product = this.products.find(p => p.id == productId);
        if (product) {
            product.stock = newStock;
            product.status = newStock < 20 ? 'low_stock' : 'active';
            this.saveProducts();
            this.renderProductsTable();
            this.updateStats();
        }
    }
    
    // Real-time updates simulation
    startRealTimeUpdates() {
        setInterval(() => {
            // Simulate new orders
            if (Math.random() < 0.1) { // 10% chance every interval
                this.simulateNewOrder();
            }
            
            // Update sales figures
            this.updateStats();
        }, 30000); // Every 30 seconds
    }
    
    simulateNewOrder() {
        // تابع شبیه‌سازی سفارش جدید غیرفعال شده - آماده برای سفارشات واقعی
        return;
    }
}

// Initialize admin dashboard when DOM is loaded
let adminDashboard;
document.addEventListener('DOMContentLoaded', () => {
    adminDashboard = new AdminDashboard();
    adminDashboard.init();
    adminDashboard.startRealTimeUpdates();
    
    // Add CSS for notifications
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        .notification {
            animation: slideIn 0.3s ease;
        }
    `;
    document.head.appendChild(style);
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminDashboard;
}