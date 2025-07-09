// Latest News Dashboard JavaScript

class NewsDashboard {
    constructor() {
        this.currentView = 'dashboard';
        this.firstNewsLoad = true;
        this.firstVideosLoad = true;
        this.init();
    }

    init() {
        this.loadDashboard();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Category and country change events
        document.getElementById('categorySelect').addEventListener('change', () => {
            if (this.currentView === 'news') {
                this.loadNews();
            } else {
                this.loadDashboard();
            }
        });

        document.getElementById('countrySelect').addEventListener('change', () => {
            if (this.currentView === 'news') {
                this.loadNews();
            } else {
                this.loadDashboard();
            }
        });

        // Video query input
        document.getElementById('videoQuery').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.loadVideos();
            }
        });
    }

    showLoading() {
        document.getElementById('loadingSpinner').classList.remove('d-none');
        document.getElementById('dashboardContent').style.opacity = '0.5';
    }

    hideLoading() {
        document.getElementById('loadingSpinner').classList.add('d-none');
        document.getElementById('dashboardContent').style.opacity = '1';
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');
        errorText.textContent = message;
        errorDiv.classList.remove('d-none');
        
        setTimeout(() => {
            errorDiv.classList.add('d-none');
        }, 5000);
    }

    hideError() {
        document.getElementById('errorMessage').classList.add('d-none');
    }

    async loadDashboard() {
        this.currentView = 'dashboard';
        this.showLoading();
        this.hideError();

        try {
            const response = await fetch('/api/dashboard');
            const data = await response.json();

            if (data.success) {
                this.renderNews(data.data.news);
                this.renderVideos(data.data.videos);
            } else {
                this.showError('Failed to load dashboard data');
            }
        } catch (error) {
            console.error('Error loading dashboard:', error);
            this.showError('Failed to load dashboard data');
        } finally {
            this.hideLoading();
        }
    }

    async loadNews() {
        this.currentView = 'news';
        this.showLoading();
        this.hideError();

        const category = document.getElementById('categorySelect').value;
        const country = document.getElementById('countrySelect').value;

        try {
            const response = await fetch(`/api/news?category=${category}&country=${country}`);
            const data = await response.json();

            if (data.success) {
                this.renderNews(data.data);
            } else {
                this.showError('Failed to load news');
            }
        } catch (error) {
            console.error('Error loading news:', error);
            this.showError('Failed to load news');
        } finally {
            this.hideLoading();
        }
    }

    async loadVideos() {
        this.currentView = 'videos';
        this.showLoading();
        this.hideError();

        const query = document.getElementById('videoQuery').value || 'latest news';

        try {
            const response = await fetch(`/api/youtube?query=${encodeURIComponent(query)}`);
            const data = await response.json();

            if (data.success) {
                this.renderVideos(data.data);
            } else {
                this.showError('Failed to load videos');
            }
        } catch (error) {
            console.error('Error loading videos:', error);
            this.showError('Failed to load videos');
        } finally {
            this.hideLoading();
        }
    }

    renderNews(newsData) {
        const newsContainer = document.getElementById('newsContainer');
        
        if (!newsData || newsData.length === 0) {
            newsContainer.innerHTML = '<div class="col-12 text-center"><p class="text-muted">No news articles found.</p></div>';
            return;
        }

        const animate = this.firstNewsLoad;
        const newsHTML = newsData.map(article => {
            const publishedDate = new Date(article.publishedAt).toLocaleDateString();
            const sourceName = article.source?.name || 'Unknown Source';
            return `
                <div class="col-md-6 col-lg-4 news-article${animate ? ' fade-in' : ''}">
                    <div class="card h-100">
                        <img src="${article.urlToImage}" class="news-image" alt="${article.title}" 
                             onerror="this.src='/static/img/placeholder.png'">
                        <div class="news-content">
                            <h6 class="news-title">
                                <a href="${article.url}" target="_blank" class="text-decoration-none">
                                    ${article.title}
                                </a>
                            </h6>
                            <p class="news-description">${article.description}</p>
                            <div class="news-meta">
                                <span class="news-source">${sourceName}</span> • 
                                <span>${publishedDate}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        newsContainer.innerHTML = newsHTML;
        this.firstNewsLoad = false;
    }

    renderVideos(videosData) {
        const videosContainer = document.getElementById('videosContainer');
        
        if (!videosData || videosData.length === 0) {
            videosContainer.innerHTML = '<p class="text-muted text-center">No videos found.</p>';
            return;
        }

        const animate = this.firstVideosLoad;
        const videosHTML = videosData.map(video => {
            const publishedDate = new Date(video.publishedAt).toLocaleDateString();
            const viewCount = this.formatNumber(video.viewCount);
            const likeCount = this.formatNumber(video.likeCount);
            return `
                <div class="video-item${animate ? ' fade-in' : ''}">
                    <img src="${video.thumbnail}" class="video-thumbnail" alt="${video.title}"
                         onclick="openVideoModal('${video.id}', '${video.title}')"
                         onerror="this.src='/static/img/placeholder.png'">
                    <h6 class="video-title">${video.title}</h6>
                    <p class="video-channel">${video.channelTitle}</p>
                    <div class="video-stats">
                        <i class="fas fa-eye me-1"></i>${viewCount} views • 
                        <i class="fas fa-thumbs-up me-1"></i>${likeCount} likes • 
                        <span>${publishedDate}</span>
                    </div>
                </div>
            `;
        }).join('');

        videosContainer.innerHTML = videosHTML;
        this.firstVideosLoad = false;
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    refreshData() {
        if (this.currentView === 'dashboard') {
            this.loadDashboard();
        } else if (this.currentView === 'news') {
            this.loadNews();
        } else if (this.currentView === 'videos') {
            this.loadVideos();
        }
    }
}

// Global functions for HTML onclick handlers
function loadDashboard() {
    dashboard.loadDashboard();
    updateNavigation('dashboard');
}

function loadNews() {
    dashboard.loadNews();
    updateNavigation('news');
}

function loadVideos() {
    dashboard.loadVideos();
    updateNavigation('videos');
}

function refreshData() {
    dashboard.refreshData();
}

function updateNavigation(activeView) {
    // Update navigation active states
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    const activeLink = document.querySelector(`[onclick*="${activeView}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

function openVideoModal(videoId, title) {
    const modal = new bootstrap.Modal(document.getElementById('videoModal'));
    const modalTitle = document.getElementById('videoModalTitle');
    const modalFrame = document.getElementById('videoModalFrame');
    
    modalTitle.textContent = title;
    modalFrame.src = `https://www.youtube.com/embed/${videoId}`;
    modal.show();
}

// Initialize dashboard when DOM is loaded
let dashboard;
document.addEventListener('DOMContentLoaded', function() {
    dashboard = new NewsDashboard();
});

// Auto-refresh every 5 minutes
setInterval(() => {
    if (dashboard) {
        dashboard.refreshData();
    }
}, 300000); 