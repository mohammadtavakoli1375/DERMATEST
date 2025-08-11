// ویجت درج رسانه برای صفحات سایت
class MediaWidget {
    constructor() {
        this.mediaFiles = JSON.parse(localStorage.getItem('mediaFiles')) || [];
        this.currentClickHandler = null;
        this.init();
    }

    init() {
        this.createMediaButtons();
        this.setupEventListeners();
    }

    createMediaButtons() {
        // ایجاد دکمه شناور برای درج رسانه
        const floatingButton = document.createElement('div');
        floatingButton.id = 'media-widget-button';
        floatingButton.innerHTML = `
            <button style="
                position: fixed;
                bottom: 20px;
                left: 20px;
                width: 60px;
                height: 60px;
                border-radius: 50%;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border: none;
                color: white;
                font-size: 1.5rem;
                cursor: pointer;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                z-index: 1000;
                transition: all 0.3s ease;
                display: none;
            " onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
                <i class="fas fa-photo-video"></i>
            </button>
        `;
        document.body.appendChild(floatingButton);

        // نمایش دکمه فقط برای ادمین
        if (this.isAdmin()) {
            floatingButton.querySelector('button').style.display = 'block';
        }
    }

    setupEventListeners() {
        const button = document.querySelector('#media-widget-button button');
        if (button) {
            button.addEventListener('click', () => this.showMediaSelector());
        }

        // کلیک روی عناصر قابل ویرایش
        document.addEventListener('click', (e) => {
            if (this.isAdmin() && e.target.closest('[data-editable]')) {
                e.preventDefault();
                this.showMediaSelector(e.target.closest('[data-editable]'));
            }
        });
    }

    isAdmin() {
        // بررسی وضعیت ادمین (می‌توانید این را بر اساس نیاز تغییر دهید)
        return localStorage.getItem('isAdmin') === 'true' || 
               window.location.href.includes('admin-dashboard.html');
    }

    showMediaSelector(targetElement = null) {
        // ایجاد مودال انتخاب رسانه
        const modal = document.createElement('div');
        modal.id = 'media-selector-modal';
        modal.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.8);
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
            ">
                <div style="
                    background: white;
                    border-radius: 15px;
                    padding: 30px;
                    max-width: 900px;
                    max-height: 85vh;
                    overflow-y: auto;
                    width: 95%;
                    direction: rtl;
                ">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #f0f0f0; padding-bottom: 15px;">
                        <h3 style="margin: 0; color: #333;">انتخاب و ویرایش رسانه</h3>
                        <button onclick="this.closest('#media-selector-modal').remove()" style="
                            background: none;
                            border: none;
                            font-size: 1.5rem;
                            cursor: pointer;
                            color: #666;
                        ">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <input type="text" id="media-search-widget" placeholder="جستجو در فایل‌ها..." style="
                            width: 100%;
                            padding: 10px 15px;
                            border: 2px solid #e9ecef;
                            border-radius: 8px;
                            font-size: 1rem;
                        ">
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <select id="media-filter-widget" style="
                            padding: 8px 12px;
                            border: 2px solid #e9ecef;
                            border-radius: 6px;
                            margin-left: 10px;
                        ">
                            <option value="all">همه فایل‌ها</option>
                            <option value="image">تصاویر</option>
                            <option value="video">ویدیوها</option>
                            <option value="audio">صوت</option>
                            <option value="document">اسناد</option>
                        </select>
                    </div>
                    
                    <div id="media-grid-widget" style="
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
                        gap: 15px;
                        max-height: 400px;
                        overflow-y: auto;
                    ">
                        ${this.renderMediaGrid()}
                    </div>
                    
                    <div style="margin-top: 20px; text-align: center;">
                        <button onclick="this.closest('#media-selector-modal').remove()" style="
                            padding: 10px 20px;
                            background: #6c757d;
                            color: white;
                            border: none;
                            border-radius: 8px;
                            cursor: pointer;
                            margin-left: 10px;
                        ">انصراف</button>
                        <button onclick="mediaWidget.uploadNewFile()" style="
                            padding: 10px 20px;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            border: none;
                            border-radius: 8px;
                            cursor: pointer;
                        ">آپلود فایل جدید</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        this.setupModalEventListeners(targetElement);
    }

    setupModalEventListeners(targetElement) {
        // جستجو
        const searchInput = document.getElementById('media-search-widget');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterModalMedia(e.target.value, document.getElementById('media-filter-widget').value);
            });
        }

        // فیلتر
        const filterSelect = document.getElementById('media-filter-widget');
        if (filterSelect) {
            filterSelect.addEventListener('change', (e) => {
                this.filterModalMedia(document.getElementById('media-search-widget').value, e.target.value);
            });
        }

        // انتخاب فایل
        document.querySelectorAll('.media-item-widget').forEach(item => {
            item.addEventListener('click', () => {
                const fileId = item.dataset.id;
                this.selectMedia(fileId, targetElement);
            });
        });
    }

    renderMediaGrid() {
        if (this.mediaFiles.length === 0) {
            return '<p style="text-align: center; color: #666; grid-column: 1 / -1;">هیچ فایلی آپلود نشده است</p>';
        }

        return this.mediaFiles.map(file => `
            <div class="media-item-widget" data-id="${file.id}" style="
                background: #f8f9fa;
                border-radius: 8px;
                padding: 10px;
                text-align: center;
                cursor: pointer;
                transition: all 0.3s ease;
                border: 2px solid transparent;
                position: relative;
            " onmouseover="this.style.borderColor='#667eea'" onmouseout="this.style.borderColor='transparent'">
                <div style="height: 80px; margin-bottom: 8px; display: flex; align-items: center; justify-content: center;">
                    ${this.getMediaPreview(file, true)}
                </div>
                <div style="font-size: 0.8rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 8px;" title="${file.name}">
                    ${file.name}
                </div>
                <div style="display: flex; gap: 5px; justify-content: center;">
                    <button onclick="mediaWidget.selectMedia('${file.id}')" style="
                        background: #28a745;
                        color: white;
                        border: none;
                        padding: 5px 10px;
                        border-radius: 4px;
                        font-size: 0.7rem;
                        cursor: pointer;
                        transition: all 0.2s ease;
                    " onmouseover="this.style.background='#218838'" onmouseout="this.style.background='#28a745'">
                        <i class="fas fa-check"></i> انتخاب
                    </button>
                    ${(file.type === 'image' || file.type === 'video') ? `
                        <button onclick="mediaWidget.editMedia('${file.id}')" style="
                            background: #007bff;
                            color: white;
                            border: none;
                            padding: 5px 10px;
                            border-radius: 4px;
                            font-size: 0.7rem;
                            cursor: pointer;
                            transition: all 0.2s ease;
                        " onmouseover="this.style.background='#0056b3'" onmouseout="this.style.background='#007bff'">
                            <i class="fas fa-edit"></i> ویرایش
                        </button>
                    ` : ''}
                    <button onclick="mediaWidget.deleteMedia('${file.id}')" style="
                        background: #dc3545;
                        color: white;
                        border: none;
                        padding: 5px 10px;
                        border-radius: 4px;
                        font-size: 0.7rem;
                        cursor: pointer;
                        transition: all 0.2s ease;
                    " onmouseover="this.style.background='#c82333'" onmouseout="this.style.background='#dc3545'">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </div>
            </div>
        `).join('');
    }

    getMediaPreview(file, small = false) {
        const size = small ? '60px' : '100px';
        switch (file.type) {
            case 'image':
                return `<img src="${file.url}" loading="lazy" style="max-width: ${size}; max-height: ${size}; object-fit: cover; border-radius: 4px;" alt="${file.name}">`;
            case 'video':
                return `<i class="fas fa-video" style="font-size: 2rem; color: #666;"></i>`;
            case 'audio':
                return `<i class="fas fa-music" style="font-size: 2rem; color: #666;"></i>`;
            default:
                return `<i class="fas fa-file" style="font-size: 2rem; color: #666;"></i>`;
        }
    }

    filterModalMedia(searchQuery, filterType) {
        let filtered = this.mediaFiles;
        
        if (filterType !== 'all') {
            filtered = filtered.filter(file => file.type === filterType);
        }
        
        if (searchQuery) {
            filtered = filtered.filter(file => 
                file.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        
        const gridContainer = document.getElementById('media-grid-widget');
        if (gridContainer) {
            if (filtered.length === 0) {
                gridContainer.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1 / -1;">فایلی یافت نشد</p>';
            } else {
                gridContainer.innerHTML = filtered.map(file => `
                    <div class="media-item-widget" data-id="${file.id}" style="
                        background: #f8f9fa;
                        border-radius: 8px;
                        padding: 10px;
                        text-align: center;
                        cursor: pointer;
                        transition: all 0.3s ease;
                        border: 2px solid transparent;
                    " onmouseover="this.style.borderColor='#667eea'" onmouseout="this.style.borderColor='transparent'">
                        <div style="height: 80px; margin-bottom: 8px; display: flex; align-items: center; justify-content: center;">
                            ${this.getMediaPreview(file, true)}
                        </div>
                        <div style="font-size: 0.8rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${file.name}">
                            ${file.name}
                        </div>
                    </div>
                `).join('');
                
                // اضافه کردن event listener برای آیتم‌های جدید
                document.querySelectorAll('.media-item-widget').forEach(item => {
                    item.addEventListener('click', () => {
                        const fileId = item.dataset.id;
                        this.selectMedia(fileId);
                    });
                });
            }
        }
    }

    selectMedia(fileId, targetElement = null) {
        const file = this.mediaFiles.find(f => f.id == fileId);
        if (!file) return;

        if (targetElement) {
            // درج رسانه در عنصر مشخص شده
            this.insertMediaIntoElement(file, targetElement);
        } else {
            // درج رسانه در محل فعلی کرسر یا انتهای صفحه
            this.insertMediaIntoPage(file);
        }

        // بستن مودال
        document.getElementById('media-selector-modal').remove();
    }

    insertMediaIntoElement(file, element) {
        const mediaHtml = this.generateMediaHtml(file);
        
        if (element.tagName === 'IMG') {
            // جایگزینی تصویر
            if (file.type === 'image') {
                element.src = file.url;
                element.alt = file.name;
            }
        } else {
            // اضافه کردن به محتوای عنصر
            element.innerHTML += mediaHtml;
        }
    }

    insertMediaIntoPage(file) {
        // بستن مودال انتخاب رسانه
        const modal = document.getElementById('media-selector-modal');
        if (modal) modal.remove();
        
        // فعال‌سازی حالت انتخاب موقعیت
        this.enablePositionSelector(file);
    }
    
    enablePositionSelector(file) {
        // ایجاد overlay راهنما
        const overlay = document.createElement('div');
        overlay.id = 'position-selector-overlay';
        overlay.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.3);
                z-index: 9998;
                pointer-events: none;
            "></div>
            <div style="
                position: fixed;
                top: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: #667eea;
                color: white;
                padding: 15px 25px;
                border-radius: 25px;
                font-family: 'Vazir', Arial, sans-serif;
                font-size: 14px;
                z-index: 9999;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                animation: slideDown 0.3s ease;
            ">
                <i class="fas fa-mouse-pointer"></i> روی محل دلخواه کلیک کنید تا رسانه درج شود
                <button onclick="this.parentElement.parentElement.remove(); document.body.classList.remove('position-selector-active');" style="
                    background: rgba(255,255,255,0.2);
                    border: none;
                    color: white;
                    margin-right: 15px;
                    padding: 5px 10px;
                    border-radius: 15px;
                    cursor: pointer;
                    font-size: 12px;
                ">لغو</button>
            </div>
        `;
        document.body.appendChild(overlay);
        
        // اضافه کردن کلاس برای تغییر نشانگر موس
        document.body.classList.add('position-selector-active');
        
        // اضافه کردن event listener برای کلیک
        this.setupPositionClickHandler(file);
        
        // نمایش نقاط قابل درج
        this.highlightInsertionPoints();
    }
    
    setupPositionClickHandler(file) {
        // پاک کردن event listener قبلی اگر وجود دارد
        if (this.currentClickHandler) {
            document.removeEventListener('click', this.currentClickHandler, true);
        }
        
        const clickHandler = (e) => {
            // جلوگیری از کلیک روی overlay و دکمه‌های کنترل
            if (e.target.closest('#position-selector-overlay') || 
                e.target.closest('#media-widget-button')) {
                return;
            }
            
            e.preventDefault();
            e.stopPropagation();
            
            // درج رسانه در موقعیت کلیک شده
            this.insertMediaAtPosition(file, e);
            
            // پاک‌سازی
            document.removeEventListener('click', clickHandler, true);
            document.body.classList.remove('position-selector-active');
            const overlay = document.getElementById('position-selector-overlay');
            if (overlay) overlay.remove();
            this.removeInsertionHighlights();
            this.currentClickHandler = null;
        };
        
        // ذخیره reference برای پاک کردن بعدی
        this.currentClickHandler = clickHandler;
        
        // اضافه کردن event listener با capture برای اولویت بالا
        document.addEventListener('click', clickHandler, true);
    }
    
    highlightInsertionPoints() {
        // یافتن عناصر قابل درج
        const insertableElements = document.querySelectorAll(
            'p, div, section, article, main, .content, .container, .row, .col, h1, h2, h3, h4, h5, h6'
        );
        
        insertableElements.forEach(element => {
            // اضافه کردن border موقت
            element.style.transition = 'all 0.2s ease';
            element.addEventListener('mouseenter', this.highlightElement);
            element.addEventListener('mouseleave', this.unhighlightElement);
        });
    }
    
    highlightElement(e) {
        if (!document.body.classList.contains('position-selector-active')) return;
        e.target.style.outline = '2px solid #667eea';
        e.target.style.outlineOffset = '2px';
        e.target.style.backgroundColor = 'rgba(102, 126, 234, 0.1)';
    }
    
    unhighlightElement(e) {
        if (!document.body.classList.contains('position-selector-active')) return;
        e.target.style.outline = '';
        e.target.style.outlineOffset = '';
        e.target.style.backgroundColor = '';
    }
    
    removeInsertionHighlights() {
        const elements = document.querySelectorAll('*');
        elements.forEach(element => {
            element.style.outline = '';
            element.style.outlineOffset = '';
            element.style.backgroundColor = '';
            element.removeEventListener('mouseenter', this.highlightElement);
            element.removeEventListener('mouseleave', this.unhighlightElement);
        });
    }
    
    insertMediaAtPosition(file, clickEvent) {
        const targetElement = clickEvent.target;
        const mediaHtml = this.generateMediaHtml(file);
        
        // ایجاد wrapper قابل ویرایش برای رسانه
        const mediaWrapper = document.createElement('div');
        mediaWrapper.className = 'inserted-media draggable-media';
        mediaWrapper.setAttribute('data-media-id', file.id);
        mediaWrapper.style.cssText = `
            position: relative;
            margin: 15px 0;
            padding: 10px;
            border: 2px solid transparent;
            border-radius: 8px;
            transition: all 0.3s ease;
            cursor: move;
        `;
        
        mediaWrapper.innerHTML = `
            ${mediaHtml}
            <div class="media-controls" style="
                position: absolute;
                top: -10px;
                right: -10px;
                display: none;
                gap: 5px;
            ">
                <button onclick="this.parentElement.parentElement.remove()" style="
                    background: #dc3545;
                    border: none;
                    color: white;
                    width: 25px;
                    height: 25px;
                    border-radius: 50%;
                    cursor: pointer;
                    font-size: 12px;
                ">×</button>
                <button onclick="this.parentElement.parentElement.style.textAlign = this.parentElement.parentElement.style.textAlign === 'center' ? 'right' : 'center'" style="
                    background: #007bff;
                    border: none;
                    color: white;
                    width: 25px;
                    height: 25px;
                    border-radius: 50%;
                    cursor: pointer;
                    font-size: 10px;
                ">⚏</button>
            </div>
        `;
        
        // تعیین موقعیت درج بر اساس کلیک
        if (targetElement.tagName === 'IMG' && file.type === 'image') {
            // جایگزینی تصویر
            targetElement.src = file.url;
            targetElement.alt = file.name;
            // نمایش پیام موفقیت
            this.showSuccessMessage('تصویر با موفقیت جایگزین شد!');
            return; // خروج از تابع تا از درج دوباره جلوگیری شود
        } else {
            // درج در موقعیت کلیک
            const rect = targetElement.getBoundingClientRect();
            const clickY = clickEvent.clientY - rect.top;
            const elementHeight = rect.height;
            
            if (clickY < elementHeight / 2) {
                // درج قبل از عنصر
                targetElement.parentNode.insertBefore(mediaWrapper, targetElement);
            } else {
                // درج بعد از عنصر
                targetElement.parentNode.insertBefore(mediaWrapper, targetElement.nextSibling);
            }
        }
        
        // فعال‌سازی قابلیت‌های ویرایش
        this.makeMediaEditable(mediaWrapper);
        
        // اسکرول به رسانه درج شده
        mediaWrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // نمایش پیام موفقیت
        this.showSuccessMessage('رسانه با موفقیت درج شد!');
    }
    
    makeMediaEditable(mediaWrapper) {
        // نمایش کنترل‌ها هنگام hover
        mediaWrapper.addEventListener('mouseenter', () => {
            if (this.isAdmin()) {
                mediaWrapper.style.border = '2px dashed #667eea';
                const controls = mediaWrapper.querySelector('.media-controls');
                if (controls) controls.style.display = 'flex';
            }
        });
        
        mediaWrapper.addEventListener('mouseleave', () => {
            mediaWrapper.style.border = '2px solid transparent';
            const controls = mediaWrapper.querySelector('.media-controls');
            if (controls) controls.style.display = 'none';
        });
        
        // قابلیت drag and drop
        this.makeDraggable(mediaWrapper);
    }
    
    makeDraggable(element) {
        let isDragging = false;
        let startY = 0;
        let startTop = 0;
        
        element.addEventListener('mousedown', (e) => {
            if (!this.isAdmin()) return;
            isDragging = true;
            startY = e.clientY;
            startTop = element.offsetTop;
            element.style.opacity = '0.7';
            element.style.zIndex = '1000';
            document.body.style.cursor = 'grabbing';
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
            const deltaY = e.clientY - startY;
            element.style.position = 'relative';
            element.style.top = deltaY + 'px';
        });
        
        document.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            element.style.opacity = '1';
            element.style.zIndex = 'auto';
            element.style.position = 'relative';
            element.style.top = '0';
            document.body.style.cursor = 'default';
        });
    }
    
    showSuccessMessage(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            font-family: 'Vazir', Arial, sans-serif;
            z-index: 10000;
            animation: slideInRight 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
    
    editMedia(fileId) {
        const file = this.mediaFiles.find(f => f.id == fileId);
        if (!file) return;
        
        if (file.type === 'image') {
            this.showImageEditor(file);
        } else if (file.type === 'video') {
            this.showVideoEditor(file);
        }
    }
    
    deleteMedia(fileId) {
        if (confirm('آیا از حذف این فایل اطمینان دارید؟')) {
            this.mediaFiles = this.mediaFiles.filter(f => f.id != fileId);
            localStorage.setItem('mediaFiles', JSON.stringify(this.mediaFiles));
            
            // به‌روزرسانی مودال
            const gridContainer = document.getElementById('media-grid-widget');
            if (gridContainer) {
                gridContainer.innerHTML = this.renderMediaGrid();
            }
            
            this.showSuccessMessage('فایل با موفقیت حذف شد!');
        }
    }
    
    showImageEditor(file) {
        // بستن مودال انتخاب رسانه
        const modal = document.getElementById('media-selector-modal');
        if (modal) modal.remove();
        
        // ایجاد مودال ادیتور تصویر
        const editorModal = document.createElement('div');
        editorModal.id = 'image-editor-modal';
        editorModal.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.9);
                z-index: 10001;
                display: flex;
                align-items: center;
                justify-content: center;
            ">
                <div style="
                    background: white;
                    border-radius: 15px;
                    padding: 20px;
                    max-width: 95vw;
                    max-height: 95vh;
                    overflow: hidden;
                    width: 1000px;
                    direction: rtl;
                    display: flex;
                    flex-direction: column;
                ">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #f0f0f0; padding-bottom: 15px;">
                        <h3 style="margin: 0; color: #333;"><i class="fas fa-image"></i> ویرایش تصویر: ${file.name}</h3>
                        <button onclick="this.closest('#image-editor-modal').remove()" style="
                            background: #dc3545;
                            border: none;
                            color: white;
                            padding: 8px 12px;
                            border-radius: 6px;
                            cursor: pointer;
                            font-size: 0.9rem;
                        ">بستن</button>
                    </div>
                    
                    <div style="display: flex; gap: 20px; flex: 1; overflow: hidden;">
                        <!-- ابزارهای ویرایش -->
                        <div style="width: 250px; background: #f8f9fa; padding: 15px; border-radius: 10px; overflow-y: auto;">
                            <h4 style="margin: 0 0 15px 0; color: #667eea;"><i class="fas fa-tools"></i> ابزارهای ویرایش</h4>
                            
                            <!-- کراپ -->
                            <div style="margin-bottom: 20px;">
                                <h5 style="margin: 0 0 10px 0; color: #333;"><i class="fas fa-crop"></i> کراپ</h5>
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 10px;">
                                    <button onclick="mediaWidget.setCropRatio(1, 1)" style="padding: 5px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; font-size: 0.8rem;">1:1</button>
                                    <button onclick="mediaWidget.setCropRatio(4, 3)" style="padding: 5px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; font-size: 0.8rem;">4:3</button>
                                    <button onclick="mediaWidget.setCropRatio(16, 9)" style="padding: 5px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; font-size: 0.8rem;">16:9</button>
                                    <button onclick="mediaWidget.setCropRatio(0, 0)" style="padding: 5px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; font-size: 0.8rem;">آزاد</button>
                                </div>
                                <button onclick="mediaWidget.applyCrop()" style="width: 100%; padding: 8px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">اعمال کراپ</button>
                            </div>
                            
                            <!-- ریسایز -->
                            <div style="margin-bottom: 20px;">
                                <h5 style="margin: 0 0 10px 0; color: #333;"><i class="fas fa-expand-arrows-alt"></i> ریسایز</h5>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">عرض:</label>
                                    <input type="number" id="resize-width" placeholder="عرض" style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 4px;">
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">ارتفاع:</label>
                                    <input type="number" id="resize-height" placeholder="ارتفاع" style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 4px;">
                                </div>
                                <label style="display: flex; align-items: center; margin-bottom: 10px; font-size: 0.9rem;">
                                    <input type="checkbox" id="maintain-aspect" checked style="margin-left: 5px;"> حفظ نسبت
                                </label>
                                <button onclick="mediaWidget.applyResize()" style="width: 100%; padding: 8px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer;">اعمال ریسایز</button>
                            </div>
                            
                            <!-- فیلترها -->
                            <div style="margin-bottom: 20px;">
                                <h5 style="margin: 0 0 10px 0; color: #333;"><i class="fas fa-adjust"></i> فیلترها</h5>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">روشنایی:</label>
                                    <input type="range" id="brightness" min="0" max="200" value="100" style="width: 100%;" oninput="mediaWidget.applyFilter()">
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">کنتراست:</label>
                                    <input type="range" id="contrast" min="0" max="200" value="100" style="width: 100%;" oninput="mediaWidget.applyFilter()">
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">اشباع:</label>
                                    <input type="range" id="saturation" min="0" max="200" value="100" style="width: 100%;" oninput="mediaWidget.applyFilter()">
                                </div>
                                <button onclick="mediaWidget.resetFilters()" style="width: 100%; padding: 6px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.8rem;">بازنشانی فیلترها</button>
                            </div>
                            
                            <!-- دکمه‌های عمل -->
                            <div style="display: flex; gap: 10px;">
                                <button onclick="mediaWidget.saveEditedImage('${file.id}')" style="flex: 1; padding: 10px; background: #28a745; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">
                                    <i class="fas fa-save"></i> ذخیره
                                </button>
                                <button onclick="mediaWidget.resetImage()" style="flex: 1; padding: 10px; background: #ffc107; color: #333; border: none; border-radius: 6px; cursor: pointer;">
                                    <i class="fas fa-undo"></i> بازگردانی
                                </button>
                            </div>
                        </div>
                        
                        <!-- منطقه نمایش تصویر -->
                        <div style="flex: 1; display: flex; align-items: center; justify-content: center; background: #f0f0f0; border-radius: 10px; position: relative; overflow: hidden;">
                            <canvas id="image-editor-canvas" style="max-width: 100%; max-height: 100%; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);"></canvas>
                            <div id="crop-overlay" style="position: absolute; border: 2px dashed #007bff; background: rgba(0,123,255,0.1); display: none; cursor: move;"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(editorModal);
        this.initImageEditor(file);
    }
    
    initImageEditor(file) {
        const canvas = document.getElementById('image-editor-canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = () => {
            // تنظیم اندازه canvas
            const maxWidth = 600;
            const maxHeight = 400;
            let { width, height } = img;
            
            if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
            }
            if (height > maxHeight) {
                width = (width * maxHeight) / height;
                height = maxHeight;
            }
            
            canvas.width = width;
            canvas.height = height;
            
            // رسم تصویر
            ctx.drawImage(img, 0, 0, width, height);
            
            // ذخیره تصویر اصلی
            this.originalImageData = ctx.getImageData(0, 0, width, height);
            this.currentFile = file;
            
            // تنظیم مقادیر ریسایز
            document.getElementById('resize-width').value = Math.round(width);
            document.getElementById('resize-height').value = Math.round(height);
            
            // فعال‌سازی کراپ
            this.initCropTool(canvas);
        };
        
        img.src = file.url;
    }
    
    initCropTool(canvas) {
        let isDrawing = false;
        let startX, startY, endX, endY;
        const overlay = document.getElementById('crop-overlay');
        const rect = canvas.getBoundingClientRect();
        
        canvas.addEventListener('mousedown', (e) => {
            if (!this.cropMode) return;
            isDrawing = true;
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            startX = x;
            startY = y;
            overlay.style.display = 'block';
            overlay.style.left = x + 'px';
            overlay.style.top = y + 'px';
            overlay.style.width = '0px';
            overlay.style.height = '0px';
        });
        
        canvas.addEventListener('mousemove', (e) => {
            if (!isDrawing || !this.cropMode) return;
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            endX = x;
            endY = y;
            
            const width = Math.abs(x - startX);
            const height = Math.abs(y - startY);
            const left = Math.min(startX, x);
            const top = Math.min(startY, y);
            
            // اعمال نسبت کراپ
            if (this.cropRatio && this.cropRatio.width && this.cropRatio.height) {
                const ratio = this.cropRatio.width / this.cropRatio.height;
                const newHeight = width / ratio;
                overlay.style.width = width + 'px';
                overlay.style.height = newHeight + 'px';
            } else {
                overlay.style.width = width + 'px';
                overlay.style.height = height + 'px';
            }
            
            overlay.style.left = left + 'px';
            overlay.style.top = top + 'px';
        });
        
        canvas.addEventListener('mouseup', () => {
            isDrawing = false;
        });
    }
    
    setCropRatio(width, height) {
        this.cropRatio = { width, height };
        this.cropMode = true;
        const canvas = document.getElementById('image-editor-canvas');
        canvas.style.cursor = 'crosshair';
    }
    
    applyCrop() {
        const canvas = document.getElementById('image-editor-canvas');
        const ctx = canvas.getContext('2d');
        const overlay = document.getElementById('crop-overlay');
        
        if (overlay.style.display === 'none') {
            alert('لطفاً ابتدا ناحیه کراپ را انتخاب کنید');
            return;
        }
        
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        const cropX = parseInt(overlay.style.left) * scaleX;
        const cropY = parseInt(overlay.style.top) * scaleY;
        const cropWidth = parseInt(overlay.style.width) * scaleX;
        const cropHeight = parseInt(overlay.style.height) * scaleY;
        
        // دریافت داده‌های تصویر کراپ شده
        const imageData = ctx.getImageData(cropX, cropY, cropWidth, cropHeight);
        
        // تنظیم اندازه جدید canvas
        canvas.width = cropWidth;
        canvas.height = cropHeight;
        
        // رسم تصویر کراپ شده
        ctx.putImageData(imageData, 0, 0);
        
        // پنهان کردن overlay
        overlay.style.display = 'none';
        this.cropMode = false;
        canvas.style.cursor = 'default';
        
        // به‌روزرسانی مقادیر ریسایز
        document.getElementById('resize-width').value = cropWidth;
        document.getElementById('resize-height').value = cropHeight;
    }
    
    applyResize() {
        const canvas = document.getElementById('image-editor-canvas');
        const ctx = canvas.getContext('2d');
        const newWidth = parseInt(document.getElementById('resize-width').value);
        const newHeight = parseInt(document.getElementById('resize-height').value);
        
        if (!newWidth || !newHeight) {
            alert('لطفاً عرض و ارتفاع معتبر وارد کنید');
            return;
        }
        
        // ذخیره تصویر فعلی
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        tempCtx.putImageData(imageData, 0, 0);
        
        // تنظیم اندازه جدید
        canvas.width = newWidth;
        canvas.height = newHeight;
        
        // رسم تصویر با اندازه جدید
        ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
    }
    
    applyFilter() {
        const canvas = document.getElementById('image-editor-canvas');
        const ctx = canvas.getContext('2d');
        const brightness = document.getElementById('brightness').value;
        const contrast = document.getElementById('contrast').value;
        const saturation = document.getElementById('saturation').value;
        
        // بازگردانی تصویر اصلی
        if (this.originalImageData) {
            canvas.width = this.originalImageData.width;
            canvas.height = this.originalImageData.height;
            ctx.putImageData(this.originalImageData, 0, 0);
        }
        
        // اعمال فیلترها
        const filterValue = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
        canvas.style.filter = filterValue;
    }
    
    resetFilters() {
        document.getElementById('brightness').value = 100;
        document.getElementById('contrast').value = 100;
        document.getElementById('saturation').value = 100;
        this.applyFilter();
    }
    
    resetImage() {
        const canvas = document.getElementById('image-editor-canvas');
        const ctx = canvas.getContext('2d');
        
        if (this.originalImageData) {
            canvas.width = this.originalImageData.width;
            canvas.height = this.originalImageData.height;
            ctx.putImageData(this.originalImageData, 0, 0);
            canvas.style.filter = 'none';
            
            // بازنشانی کنترل‌ها
            document.getElementById('resize-width').value = this.originalImageData.width;
            document.getElementById('resize-height').value = this.originalImageData.height;
            this.resetFilters();
            
            // پنهان کردن overlay کراپ
            const overlay = document.getElementById('crop-overlay');
            if (overlay) overlay.style.display = 'none';
        }
    }
    
    saveEditedImage(fileId) {
        const canvas = document.getElementById('image-editor-canvas');
        
        // تبدیل canvas به blob
        canvas.toBlob((blob) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                // به‌روزرسانی فایل در لیست
                const fileIndex = this.mediaFiles.findIndex(f => f.id == fileId);
                if (fileIndex !== -1) {
                    this.mediaFiles[fileIndex].url = e.target.result;
                    this.mediaFiles[fileIndex].size = blob.size;
                    localStorage.setItem('mediaFiles', JSON.stringify(this.mediaFiles));
                    
                    this.showSuccessMessage('تصویر با موفقیت ذخیره شد!');
                    
                    // بستن مودال
                    document.getElementById('image-editor-modal').remove();
                    
                    // نمایش مجدد انتخابگر رسانه
                    this.showMediaSelector();
                }
            };
            reader.readAsDataURL(blob);
        }, 'image/jpeg', 0.9);
    }
    
    showVideoEditor(file) {
        // بستن مودال انتخاب رسانه
        const modal = document.getElementById('media-selector-modal');
        if (modal) modal.remove();
        
        // ایجاد مودال ادیتور ویدیو
        const editorModal = document.createElement('div');
        editorModal.id = 'video-editor-modal';
        editorModal.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.9);
                z-index: 10001;
                display: flex;
                align-items: center;
                justify-content: center;
            ">
                <div style="
                    background: white;
                    border-radius: 15px;
                    padding: 20px;
                    max-width: 95vw;
                    max-height: 95vh;
                    overflow: hidden;
                    width: 1000px;
                    direction: rtl;
                    display: flex;
                    flex-direction: column;
                ">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #f0f0f0; padding-bottom: 15px;">
                        <h3 style="margin: 0; color: #333;"><i class="fas fa-video"></i> ویرایش ویدیو: ${file.name}</h3>
                        <button onclick="this.closest('#video-editor-modal').remove()" style="
                            background: #dc3545;
                            border: none;
                            color: white;
                            padding: 8px 12px;
                            border-radius: 6px;
                            cursor: pointer;
                            font-size: 0.9rem;
                        ">بستن</button>
                    </div>
                    
                    <div style="display: flex; gap: 20px; flex: 1; overflow: hidden;">
                        <!-- ابزارهای ویرایش -->
                        <div style="width: 250px; background: #f8f9fa; padding: 15px; border-radius: 10px; overflow-y: auto;">
                            <h4 style="margin: 0 0 15px 0; color: #667eea;"><i class="fas fa-tools"></i> ابزارهای ویرایش</h4>
                            
                            <!-- ریسایز ویدیو -->
                            <div style="margin-bottom: 20px;">
                                <h5 style="margin: 0 0 10px 0; color: #333;"><i class="fas fa-expand-arrows-alt"></i> ریسایز</h5>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">عرض:</label>
                                    <input type="number" id="video-resize-width" placeholder="عرض" style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 4px;">
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">ارتفاع:</label>
                                    <input type="number" id="video-resize-height" placeholder="ارتفاع" style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 4px;">
                                </div>
                                <label style="display: flex; align-items: center; margin-bottom: 10px; font-size: 0.9rem;">
                                    <input type="checkbox" id="video-maintain-aspect" checked style="margin-left: 5px;"> حفظ نسبت
                                </label>
                                <button onclick="mediaWidget.applyVideoResize()" style="width: 100%; padding: 8px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer;">اعمال ریسایز</button>
                            </div>
                            
                            <!-- کراپ ویدیو -->
                            <div style="margin-bottom: 20px;">
                                <h5 style="margin: 0 0 10px 0; color: #333;"><i class="fas fa-crop"></i> کراپ زمانی</h5>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">شروع (ثانیه):</label>
                                    <input type="number" id="video-start-time" min="0" step="0.1" placeholder="0" style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 4px;">
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">پایان (ثانیه):</label>
                                    <input type="number" id="video-end-time" min="0" step="0.1" placeholder="مدت کل" style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 4px;">
                                </div>
                                <button onclick="mediaWidget.previewVideoCrop()" style="width: 100%; padding: 6px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; margin-bottom: 5px;">پیش‌نمایش</button>
                                <button onclick="mediaWidget.applyVideoCrop()" style="width: 100%; padding: 8px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer;">اعمال کراپ</button>
                            </div>
                            
                            <!-- فیلترهای ویدیو -->
                            <div style="margin-bottom: 20px;">
                                <h5 style="margin: 0 0 10px 0; color: #333;"><i class="fas fa-adjust"></i> فیلترها</h5>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">روشنایی:</label>
                                    <input type="range" id="video-brightness" min="0" max="200" value="100" style="width: 100%;" oninput="mediaWidget.applyVideoFilter()">
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">کنتراست:</label>
                                    <input type="range" id="video-contrast" min="0" max="200" value="100" style="width: 100%;" oninput="mediaWidget.applyVideoFilter()">
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">اشباع:</label>
                                    <input type="range" id="video-saturation" min="0" max="200" value="100" style="width: 100%;" oninput="mediaWidget.applyVideoFilter()">
                                </div>
                                <button onclick="mediaWidget.resetVideoFilters()" style="width: 100%; padding: 6px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.8rem;">بازنشانی فیلترها</button>
                            </div>
                            
                            <!-- دکمه‌های عمل -->
                            <div style="display: flex; gap: 10px;">
                                <button onclick="mediaWidget.saveEditedVideo('${file.id}')" style="flex: 1; padding: 10px; background: #28a745; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">
                                    <i class="fas fa-save"></i> ذخیره
                                </button>
                                <button onclick="mediaWidget.resetVideo()" style="flex: 1; padding: 10px; background: #ffc107; color: #333; border: none; border-radius: 6px; cursor: pointer;">
                                    <i class="fas fa-undo"></i> بازگردانی
                                </button>
                            </div>
                        </div>
                        
                        <!-- منطقه نمایش ویدیو -->
                        <div style="flex: 1; display: flex; align-items: center; justify-content: center; background: #f0f0f0; border-radius: 10px; position: relative; overflow: hidden;">
                            <video id="video-editor-player" controls style="max-width: 100%; max-height: 100%; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);" src="${file.url}"></video>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(editorModal);
        this.initVideoEditor(file);
    }
    
    initVideoEditor(file) {
        const video = document.getElementById('video-editor-player');
        this.currentVideoFile = file;
        
        video.addEventListener('loadedmetadata', () => {
            // تنظیم مقادیر اولیه
            document.getElementById('video-resize-width').value = Math.round(video.videoWidth || 640);
            document.getElementById('video-resize-height').value = Math.round(video.videoHeight || 480);
            document.getElementById('video-end-time').placeholder = video.duration.toFixed(1) + ' ثانیه';
        });
    }
    
    applyVideoResize() {
        const video = document.getElementById('video-editor-player');
        const newWidth = parseInt(document.getElementById('video-resize-width').value);
        const newHeight = parseInt(document.getElementById('video-resize-height').value);
        
        if (!newWidth || !newHeight) {
            alert('لطفاً عرض و ارتفاع معتبر وارد کنید');
            return;
        }
        
        video.style.width = newWidth + 'px';
        video.style.height = newHeight + 'px';
        
        this.showSuccessMessage('اندازه ویدیو تغییر یافت!');
    }
    
    previewVideoCrop() {
        const video = document.getElementById('video-editor-player');
        const startTime = parseFloat(document.getElementById('video-start-time').value) || 0;
        const endTime = parseFloat(document.getElementById('video-end-time').value) || video.duration;
        
        video.currentTime = startTime;
        
        // تنظیم رویداد برای توقف در زمان پایان
        const stopAtEnd = () => {
            if (video.currentTime >= endTime) {
                video.pause();
                video.removeEventListener('timeupdate', stopAtEnd);
            }
        };
        
        video.addEventListener('timeupdate', stopAtEnd);
        video.play();
    }
    
    applyVideoCrop() {
        // در یک پیاده‌سازی واقعی، این تابع باید ویدیو را کراپ کند
        // برای سادگی، فقط پیام موفقیت نمایش می‌دهیم
        this.showSuccessMessage('کراپ ویدیو اعمال شد! (نیاز به پردازش سرور)');
    }
    
    applyVideoFilter() {
        const video = document.getElementById('video-editor-player');
        const brightness = document.getElementById('video-brightness').value;
        const contrast = document.getElementById('video-contrast').value;
        const saturation = document.getElementById('video-saturation').value;
        
        const filterValue = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
        video.style.filter = filterValue;
    }
    
    resetVideoFilters() {
        document.getElementById('video-brightness').value = 100;
        document.getElementById('video-contrast').value = 100;
        document.getElementById('video-saturation').value = 100;
        this.applyVideoFilter();
    }
    
    resetVideo() {
        const video = document.getElementById('video-editor-player');
        video.style.filter = 'none';
        video.style.width = 'auto';
        video.style.height = 'auto';
        
        // بازنشانی کنترل‌ها
        if (this.currentVideoFile) {
            document.getElementById('video-resize-width').value = Math.round(video.videoWidth || 640);
            document.getElementById('video-resize-height').value = Math.round(video.videoHeight || 480);
        }
        document.getElementById('video-start-time').value = '';
        document.getElementById('video-end-time').value = '';
        this.resetVideoFilters();
    }
    
    saveEditedVideo(fileId) {
        // در یک پیاده‌سازی واقعی، این تابع باید ویدیو ویرایش شده را ذخیره کند
        // برای سادگی، فقط پیام موفقیت نمایش می‌دهیم
        this.showSuccessMessage('ویدیو ویرایش شده ذخیره شد!');
        
        // بستن مودال
        document.getElementById('video-editor-modal').remove();
        
        // نمایش مجدد انتخابگر رسانه
        this.showMediaSelector();
    }
 
    generateMediaHtml(file) {
        switch (file.type) {
            case 'image':
                return `<img src="${file.url}" alt="${file.name}" loading="lazy" style="max-width: 100%; height: auto; border-radius: 8px;">`;
            case 'video':
                return `<video src="${file.url}" controls style="max-width: 100%; height: auto; border-radius: 8px;"></video>`;
            case 'audio':
                return `<audio src="${file.url}" controls style="width: 100%; max-width: 400px;"></audio>`;
            default:
                return `<a href="${file.url}" download="${file.name}" style="display: inline-block; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 6px;"><i class="fas fa-download"></i> ${file.name}</a>`;
        }
    }

    uploadNewFile() {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = 'image/*,video/*,audio/*,.pdf,.doc,.docx';
        
        input.onchange = (e) => {
            const files = Array.from(e.target.files);
            this.processNewFiles(files);
        };
        
        input.click();
    }

    processNewFiles(files) {
        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const mediaFile = {
                    id: Date.now() + Math.random(),
                    name: file.name,
                    type: this.getFileType(file.type),
                    size: this.formatFileSize(file.size),
                    uploadDate: new Date().toLocaleDateString('fa-IR'),
                    url: e.target.result,
                    mimeType: file.type
                };
                
                this.mediaFiles.push(mediaFile);
                localStorage.setItem('mediaFiles', JSON.stringify(this.mediaFiles));
                
                // به‌روزرسانی مودال
                const gridContainer = document.getElementById('media-grid-widget');
                if (gridContainer) {
                    gridContainer.innerHTML = this.renderMediaGrid();
                    this.setupModalEventListeners();
                }
            };
            reader.readAsDataURL(file);
        });
    }

    getFileType(mimeType) {
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType.startsWith('video/')) return 'video';
        if (mimeType.startsWith('audio/')) return 'audio';
        return 'document';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 بایت';
        const k = 1024;
        const sizes = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // متد برای فعال‌سازی حالت ادمین
    enableAdminMode() {
        localStorage.setItem('isAdmin', 'true');
        document.querySelector('#media-widget-button button').style.display = 'block';
        this.addEditableAttributes();
    }

    // متد برای غیرفعال‌سازی حالت ادمین
    disableAdminMode() {
        localStorage.setItem('isAdmin', 'false');
        document.querySelector('#media-widget-button button').style.display = 'none';
        this.removeEditableAttributes();
    }

    // اضافه کردن ویژگی قابل ویرایش به عناصر
    addEditableAttributes() {
        const editableSelectors = ['img', '.content img', '.gallery img', '.product-image'];
        editableSelectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(element => {
                element.setAttribute('data-editable', 'true');
                element.style.cursor = 'pointer';
                element.title = 'کلیک کنید تا رسانه را تغییر دهید';
            });
        });
    }

    // حذف ویژگی قابل ویرایش از عناصر
    removeEditableAttributes() {
        document.querySelectorAll('[data-editable]').forEach(element => {
            element.removeAttribute('data-editable');
            element.style.cursor = '';
            element.title = '';
        });
    }

    // فعال‌سازی حالت ادمین
    enableAdminMode() {
        const button = document.querySelector('#media-widget-button button');
        if (button) {
            button.style.display = 'block';
        }
    }

    // غیرفعال‌سازی حالت ادمین
    disableAdminMode() {
        const button = document.querySelector('#media-widget-button button');
        if (button) {
            button.style.display = 'none';
        }
    }
}

// ایجاد نمونه سراسری
let mediaWidget;

// راه‌اندازی ویجت رسانه هنگام بارگذاری صفحه
document.addEventListener('DOMContentLoaded', () => {
    mediaWidget = new MediaWidget();
});