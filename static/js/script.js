// Global variables
let currentCategory = 'general';
let hasLoadedOnce = false;

// DOM elements
const newsContainer = document.getElementById('newsContainer');
const videosContainer = document.getElementById('videosContainer');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchResults = document.getElementById('searchResults');
const searchNewsContainer = document.getElementById('searchNewsContainer');
const searchVideosContainer = document.getElementById('searchVideosContainer');
const tabButtons = document.querySelectorAll('.tab-btn');

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    loadDashboard();
    setupEventListeners();
});

function setupEventListeners() {
    // Category tab buttons
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.dataset.category;
            if (category !== currentCategory) {
                currentCategory = category;
                updateActiveTab();
                loadDashboard();
            }
        });
    });

    // Search functionality
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

function updateActiveTab() {
    tabButtons.forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-category="${currentCategory}"]`).classList.add('active');
}

async function loadDashboard() {
    try {
        showLoading();
        
        // Load news and videos in parallel
        const [newsResponse, videosResponse] = await Promise.all([
            fetch(`/api/news?category=${currentCategory}`),
            fetch('/api/videos')
        ]);

        const newsData = await newsResponse.json();
        const videosData = await videosResponse.json();

        if (newsData.success) {
            displayNews(newsData.articles);
        } else {
            showError('Failed to load news: ' + newsData.error);
        }

        if (videosData.success) {
            displayVideos(videosData.videos);
        } else {
            showError('Failed to load videos: ' + videosData.error);
        }

        hideLoading();
        
        // Apply fade-in animation only on first load
        if (!hasLoadedOnce) {
            applyFadeInAnimation();
            hasLoadedOnce = true;
        }

    } catch (error) {
        console.error('Error loading dashboard:', error);
        showError('Failed to load dashboard data');
        hideLoading();
    }
}

function displayNews(articles) {
    if (!articles || articles.length === 0) {
        newsContainer.innerHTML = '<div class="no-data">No news available</div>';
        return;
    }

    const newsHTML = articles.map(article => `
        <div class="news-card">
            <div class="news-image">
                <img src="${getValidImageUrl(article.urlToImage)}" 
                     alt="${article.title}" 
                     onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                <div class="placeholder-image" style="display: none;">
                    <i class="fas fa-newspaper"></i>
                    <span>No Image</span>
                </div>
            </div>
            <div class="news-content">
                <h3 class="news-title">
                    <a href="${article.url}" target="_blank" rel="noopener noreferrer">
                        ${article.title}
                    </a>
                </h3>
                <p class="news-description">${article.description}</p>
                <div class="news-meta">
                    <span class="news-source">${article.source.name}</span>
                    <span class="news-date">${formatDate(article.publishedAt)}</span>
                </div>
            </div>
        </div>
    `).join('');

    newsContainer.innerHTML = newsHTML;
}

function displayVideos(videos) {
    if (!videos || videos.length === 0) {
        videosContainer.innerHTML = '<div class="no-data">No videos available</div>';
        return;
    }

    const videosHTML = videos.map(video => `
        <div class="video-card">
            <div class="video-thumbnail">
                <img src="${getValidImageUrl(video.thumbnail)}" 
                     alt="${video.title}"
                     onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                <div class="placeholder-image" style="display: none;">
                    <i class="fab fa-youtube"></i>
                    <span>No Thumbnail</span>
                </div>
                <div class="video-overlay">
                    <button class="play-btn" onclick="playVideo('${video.embedUrl}')">
                        <i class="fas fa-play"></i>
                    </button>
                </div>
            </div>
            <div class="video-content">
                <h3 class="video-title">
                    <a href="${video.url}" target="_blank" rel="noopener noreferrer">
                        ${video.title}
                    </a>
                </h3>
                <p class="video-description">${video.description}</p>
                <div class="video-meta">
                    <span class="video-channel">${video.channelTitle}</span>
                    <span class="video-date">${formatDate(video.publishedAt)}</span>
                </div>
            </div>
        </div>
    `).join('');

    videosContainer.innerHTML = videosHTML;
}

function getValidImageUrl(url) {
    // If URL is empty, null, or already the placeholder, return a data URI for a simple placeholder
    if (!url || url === '/static/img/placeholder.png' || url.includes('placeholder')) {
        return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlPC90ZXh0Pjwvc3ZnPg==';
    }
    return url;
}

async function performSearch() {
    const query = searchInput.value.trim();
    if (!query) return;

    try {
        showLoading();
        
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();

        if (data.success) {
            displaySearchResults(data.news, data.videos);
        } else {
            showError('Search failed: ' + data.error);
        }

        hideLoading();
    } catch (error) {
        console.error('Search error:', error);
        showError('Search failed');
        hideLoading();
    }
}

function displaySearchResults(news, videos) {
    // Hide main content and show search results
    document.querySelector('.content').style.display = 'none';
    searchResults.style.display = 'block';

    // Display search news
    if (news && news.length > 0) {
        const newsHTML = news.map(article => `
            <div class="news-card">
                <div class="news-image">
                    <img src="${getValidImageUrl(article.urlToImage)}" 
                         alt="${article.title}" 
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                    <div class="placeholder-image" style="display: none;">
                        <i class="fas fa-newspaper"></i>
                        <span>No Image</span>
                    </div>
                </div>
                <div class="news-content">
                    <h3 class="news-title">
                        <a href="${article.url}" target="_blank" rel="noopener noreferrer">
                            ${article.title}
                        </a>
                    </h3>
                    <p class="news-description">${article.description}</p>
                    <div class="news-meta">
                        <span class="news-source">${article.source.name}</span>
                        <span class="news-date">${formatDate(article.publishedAt)}</span>
                    </div>
                </div>
            </div>
        `).join('');
        searchNewsContainer.innerHTML = newsHTML;
    } else {
        searchNewsContainer.innerHTML = '<div class="no-data">No news found</div>';
    }

    // Display search videos
    if (videos && videos.length > 0) {
        const videosHTML = videos.map(video => `
            <div class="video-card">
                <div class="video-thumbnail">
                    <img src="${getValidImageUrl(video.thumbnail)}" 
                         alt="${video.title}"
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                    <div class="placeholder-image" style="display: none;">
                        <i class="fab fa-youtube"></i>
                        <span>No Thumbnail</span>
                    </div>
                    <div class="video-overlay">
                        <button class="play-btn" onclick="playVideo('${video.embedUrl}')">
                            <i class="fas fa-play"></i>
                        </button>
                    </div>
                </div>
                <div class="video-content">
                    <h3 class="video-title">
                        <a href="${video.url}" target="_blank" rel="noopener noreferrer">
                            ${video.title}
                        </a>
                    </h3>
                    <p class="video-description">${video.description}</p>
                    <div class="video-meta">
                        <span class="video-channel">${video.channelTitle}</span>
                        <span class="video-date">${formatDate(video.publishedAt)}</span>
                    </div>
                </div>
            </div>
        `).join('');
        searchVideosContainer.innerHTML = videosHTML;
    } else {
        searchVideosContainer.innerHTML = '<div class="no-data">No videos found</div>';
    }
}

function playVideo(embedUrl) {
    // Open video in new window/tab
    window.open(embedUrl, '_blank');
}

function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        return 'Unknown date';
    }
}

function showLoading() {
    newsContainer.innerHTML = '<div class="loading">Loading news...</div>';
    videosContainer.innerHTML = '<div class="loading">Loading videos...</div>';
}

function hideLoading() {
    // Loading state is handled by the display functions
}

function showError(message) {
    console.error(message);
    // You can implement a more sophisticated error display here
}

function applyFadeInAnimation() {
    const cards = document.querySelectorAll('.news-card, .video-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Add back to dashboard functionality
function backToDashboard() {
    searchResults.style.display = 'none';
    document.querySelector('.content').style.display = 'block';
    searchInput.value = '';
} 