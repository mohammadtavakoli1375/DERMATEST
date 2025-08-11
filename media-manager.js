// سیستم مدیریت محتوای چندرسانه‌ای
class MediaManager {
    constructor() {
        this.mediaFiles = JSON.parse(localStorage.getItem('mediaFiles')) || [];
        this.currentView = 'grid';
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadMediaFiles();
    }

    setupEventListeners() {
        // آپلود فایل
        const uploadBtn = document.querySelector('[data-action="upload-media"]');
        if (uploadBtn) {
            uploadBtn.addEventListener('click', () => this.showUploadArea());
        }

        // انتخاب فایل
        const fileInput = document.getElementById('media-file-input');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        }

        // فیلتر فایل‌ها
        const filterSelect = document.getElementById('media-filter');
        if (filterSelect) {
            filterSelect.addEventListener('change', (e) => this.filterFiles(e.target.value));
        }

        // جستجو
        const searchInput = document.getElementById('media-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.searchFiles(e.target.value));
        }

        // تغییر نمایش
        const viewButtons = document.querySelectorAll('[data-view]');
        viewButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.changeView(e.target.closest('button').dataset.view));
        });

        // Drag & Drop
        const uploadArea = document.getElementById('media-upload-area');
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = 'var(--primary-color)';
            });

            uploadArea.addEventListener('dragleave', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '#ddd';
            });

            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '#ddd';
                this.handleFileDrop(e);
            });
        }
    }

    showUploadArea() {
        const uploadArea = document.getElementById('media-upload-area');
        if (uploadArea) {
            uploadArea.style.display = uploadArea.style.display === 'none' ? 'block' : 'none';
        }
    }

    handleFileUpload(event) {
        const files = Array.from(event.target.files);
        this.processFiles(files);
    }

    handleFileDrop(event) {
        const files = Array.from(event.dataTransfer.files);
        this.processFiles(files);
    }

    processFiles(files) {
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
                this.saveToStorage();
                this.loadMediaFiles();
            };
            reader.readAsDataURL(file);
        });
        
        // پنهان کردن منطقه آپلود
        document.getElementById('media-upload-area').style.display = 'none';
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

    loadMediaFiles() {
        if (this.currentView === 'grid') {
            this.renderGridView();
        } else {
            this.renderListView();
        }
    }

    renderGridView() {
        const gridContainer = document.getElementById('media-grid');
        const listContainer = document.getElementById('media-list');
        
        if (gridContainer && listContainer) {
            gridContainer.style.display = 'grid';
            listContainer.style.display = 'none';
            
            gridContainer.innerHTML = this.getFilteredFiles().map(file => `
                <div class="media-item" data-id="${file.id}" style="
                    background: white;
                    border-radius: 10px;
                    padding: 15px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    text-align: center;
                    cursor: pointer;
                    transition: transform 0.3s ease;
                ">
                    <div class="media-preview" style="height: 120px; margin-bottom: 10px; display: flex; align-items: center; justify-content: center; background: #f8f9fa; border-radius: 8px;">
                        ${this.getMediaPreview(file)}
                    </div>
                    <div class="media-info">
                        <div class="media-name" style="font-weight: 600; margin-bottom: 5px; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${file.name}">
                            ${file.name}
                        </div>
                        <div class="media-details" style="font-size: 0.8rem; color: #666; margin-bottom: 10px;">
                            ${file.size} • ${file.uploadDate}
                        </div>
                        <div class="media-actions" style="display: flex; gap: 5px; justify-content: center;">
                            <button class="btn-admin btn-secondary" style="padding: 5px 10px; font-size: 0.8rem;" onclick="mediaManager.copyUrl('${file.url}')" title="کپی لینک">
                                <i class="fas fa-link"></i>
                            </button>
                            <button class="btn-admin btn-secondary" style="padding: 5px 10px; font-size: 0.8rem;" onclick="mediaManager.downloadFile('${file.url}', '${file.name}')" title="دانلود">
                                <i class="fas fa-download"></i>
                            </button>
                            <button class="btn-admin btn-secondary" style="padding: 5px 10px; font-size: 0.8rem; color: #dc3545;" onclick="mediaManager.deleteFile(${file.id})" title="حذف">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    renderListView() {
        const gridContainer = document.getElementById('media-grid');
        const listContainer = document.getElementById('media-list');
        const listBody = document.getElementById('media-list-body');
        
        if (gridContainer && listContainer && listBody) {
            gridContainer.style.display = 'none';
            listContainer.style.display = 'block';
            
            listBody.innerHTML = this.getFilteredFiles().map(file => `
                <tr data-id="${file.id}">
                    <td>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <div style="width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; background: #f8f9fa; border-radius: 6px;">
                                ${this.getFileIcon(file.type)}
                            </div>
                            <span>${file.name}</span>
                        </div>
                    </td>
                    <td><span class="status-badge status-active">${this.getTypeLabel(file.type)}</span></td>
                    <td>${file.size}</td>
                    <td>${file.uploadDate}</td>
                    <td>
                        <button class="btn-admin btn-secondary" onclick="mediaManager.copyUrl('${file.url}')" title="کپی لینک">
                            <i class="fas fa-link"></i>
                        </button>
                        <button class="btn-admin btn-secondary" onclick="mediaManager.downloadFile('${file.url}', '${file.name}')" title="دانلود">
                            <i class="fas fa-download"></i>
                        </button>
                        <button class="btn-admin btn-secondary" style="color: #dc3545;" onclick="mediaManager.deleteFile(${file.id})" title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    getMediaPreview(file) {
        switch (file.type) {
            case 'image':
                return `<img src="${file.url}" loading="lazy" style="max-width: 100%; max-height: 100%; object-fit: cover; border-radius: 6px;" alt="${file.name}">`;
            case 'video':
                return `<video src="${file.url}" style="max-width: 100%; max-height: 100%; border-radius: 6px;" controls></video>`;
            case 'audio':
                return `<div style="display: flex; flex-direction: column; align-items: center;"><i class="fas fa-music" style="font-size: 2rem; color: #666; margin-bottom: 10px;"></i><audio src="${file.url}" controls style="width: 100%;"></audio></div>`;
            default:
                return `<i class="fas fa-file" style="font-size: 3rem; color: #666;"></i>`;
        }
    }

    getFileIcon(type) {
        const icons = {
            image: 'fas fa-image',
            video: 'fas fa-video',
            audio: 'fas fa-music',
            document: 'fas fa-file'
        };
        return `<i class="${icons[type] || 'fas fa-file'}" style="color: #666;"></i>`;
    }

    getTypeLabel(type) {
        const labels = {
            image: 'تصویر',
            video: 'ویدیو',
            audio: 'صوت',
            document: 'سند'
        };
        return labels[type] || 'نامشخص';
    }

    getFilteredFiles() {
        let filtered = this.mediaFiles;
        
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(file => file.type === this.currentFilter);
        }
        
        if (this.searchQuery) {
            filtered = filtered.filter(file => 
                file.name.toLowerCase().includes(this.searchQuery.toLowerCase())
            );
        }
        
        return filtered;
    }

    filterFiles(type) {
        this.currentFilter = type;
        this.loadMediaFiles();
    }

    searchFiles(query) {
        this.searchQuery = query;
        this.loadMediaFiles();
    }

    changeView(view) {
        this.currentView = view;
        
        // به‌روزرسانی دکمه‌های نمایش
        document.querySelectorAll('[data-view]').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        
        this.loadMediaFiles();
    }

    copyUrl(url) {
        navigator.clipboard.writeText(url).then(() => {
            this.showNotification('لینک کپی شد', 'success');
        }).catch(() => {
            this.showNotification('خطا در کپی کردن لینک', 'error');
        });
    }

    downloadFile(url, filename) {
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    deleteFile(id) {
        if (confirm('آیا از حذف این فایل اطمینان دارید؟')) {
            this.mediaFiles = this.mediaFiles.filter(file => file.id !== id);
            this.saveToStorage();
            this.loadMediaFiles();
            this.showNotification('فایل حذف شد', 'success');
        }
    }

    saveToStorage() {
        localStorage.setItem('mediaFiles', JSON.stringify(this.mediaFiles));
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#007bff'};
            color: white;
            border-radius: 8px;
            z-index: 10000;
            font-weight: 500;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // متد برای دریافت فایل‌ها برای استفاده در سایر بخش‌ها
    getMediaFiles() {
        return this.mediaFiles;
    }

    // متد برای دریافت فایل بر اساس ID
    getFileById(id) {
        return this.mediaFiles.find(file => file.id === id);
    }
}

// ایجاد نمونه سراسری
let mediaManager;

// راه‌اندازی مدیر رسانه هنگام بارگذاری صفحه
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('media-grid')) {
        mediaManager = new MediaManager();
    }
});