import requests
import os
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import json
from bs4 import BeautifulSoup
import feedparser

class NewsCollector:
    def __init__(self):
        # Public RSS feeds that don't require API keys
        self.rss_feeds = {
            'general': [
                'https://feeds.bbci.co.uk/news/rss.xml',
                'https://rss.cnn.com/rss/edition.rss',
                'https://feeds.reuters.com/Reuters/worldNews'
            ],
            'technology': [
                'https://feeds.feedburner.com/TechCrunch/',
                'https://www.wired.com/feed/rss',
                'https://feeds.arstechnica.com/arstechnica/index'
            ],
            'business': [
                'https://feeds.reuters.com/reuters/businessNews',
                'https://feeds.feedburner.com/entrepreneur/latest',
                'https://www.economist.com/finance-and-economics/rss.xml'
            ],
            'sports': [
                'https://feeds.bbci.co.uk/sport/rss.xml',
                'https://www.espn.com/espn/rss/news',
                'https://feeds.feedburner.com/Deadspin'
            ],
            'health': [
                'https://www.medicalnewstoday.com/rss.xml',
                'https://feeds.feedburner.com/WebMDHealth',
                'https://www.healthline.com/rss/medical'
            ]
        }
    
    def get_latest_news(self, category: str = 'general', country: str = 'us', page_size: int = 20) -> List[Dict]:
        """
        Get latest news from public RSS feeds
        
        Args:
            category: News category (general, business, technology, etc.)
            country: Country code (us, gb, etc.) - not used for RSS feeds
            page_size: Number of articles to return
            
        Returns:
            List of news articles
        """
        return self._get_news_from_rss(category, page_size)
    
    def _get_news_from_rss(self, category: str, page_size: int) -> List[Dict]:
        """Get news from public RSS feeds"""
        articles = []
        feeds = self.rss_feeds.get(category, self.rss_feeds['general'])
        
        for feed_url in feeds:
            try:
                feed = feedparser.parse(feed_url)
                for entry in feed.entries[:10]:  # Get first 10 from each feed
                    article = {
                        'title': entry.get('title', 'No title'),
                        'description': entry.get('summary', 'No description'),
                        'url': entry.get('link', '#'),
                        'urlToImage': self._extract_image_from_entry(entry),
                        'publishedAt': self._parse_date(entry.get('published', '')),
                        'source': {'name': feed.feed.get('title', 'Unknown Source')},
                        'author': entry.get('author', 'Unknown Author'),
                        'content': entry.get('summary', '')
                    }
                    articles.append(article)
            except Exception as e:
                print(f"Error fetching from {feed_url}: {e}")
                continue
        
        # Remove duplicates and limit results
        unique_articles = self._remove_duplicates(articles)
        return unique_articles[:page_size]
    
    def _extract_image_from_entry(self, entry) -> Optional[str]:
        """Extract image URL from RSS entry"""
        # Try to get image from media content
        if hasattr(entry, 'media_content') and entry.media_content:
            return entry.media_content[0]['url']
        
        # Try to get image from enclosures
        if hasattr(entry, 'enclosures') and entry.enclosures:
            for enclosure in entry.enclosures:
                if enclosure.get('type', '').startswith('image/'):
                    return enclosure.get('href', '')
        
        # Try to extract from content
        if hasattr(entry, 'content') and entry.content:
            soup = BeautifulSoup(entry.content[0].value, 'html5lib')
            img = soup.find('img')
            if img and img.get('src'):
                return img['src']
        
        # Return None instead of placeholder URL
        return None
    
    def _parse_date(self, date_str: str) -> str:
        """Parse date string to ISO format"""
        try:
            # Try to parse common RSS date formats
            from email.utils import parsedate_to_datetime
            dt = parsedate_to_datetime(date_str)
            return dt.isoformat()
        except:
            return datetime.now().isoformat()
    
    def _remove_duplicates(self, articles: List[Dict]) -> List[Dict]:
        """Remove duplicate articles based on title"""
        seen_titles = set()
        unique_articles = []
        
        for article in articles:
            title = article.get('title', '').lower().strip()
            if title and title not in seen_titles:
                seen_titles.add(title)
                unique_articles.append(article)
        
        return unique_articles
    
    def search_news(self, query: str, page_size: int = 20) -> List[Dict]:
        """Search for news articles by keyword"""
        # For now, return general news since RSS search is limited
        return self._get_news_from_rss('general', page_size) 