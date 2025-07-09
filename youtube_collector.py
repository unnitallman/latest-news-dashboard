import os
import requests
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import json
from bs4 import BeautifulSoup
import re

class YouTubeCollector:
    def __init__(self):
        # Public video sources that don't require API keys
        self.video_sources = {
            'news': [
                'https://www.youtube.com/feeds/videos.xml?channel_id=UCJWh7F3AFyQx01V5JounrAw',  # BBC News
                'https://www.youtube.com/feeds/videos.xml?channel_id=UCupvZ-0Kj1u9j4hKc7Zz0UQ',  # CNN
                'https://www.youtube.com/feeds/videos.xml?channel_id=UCXIJgqnII2GOs4q7QqGQbQw'   # Reuters
            ],
            'technology': [
                'https://www.youtube.com/feeds/videos.xml?channel_id=UCBJycsmduvYEL83R_U4JriQ',  # Marques Brownlee
                'https://www.youtube.com/feeds/videos.xml?channel_id=UCsT0YIqwnpJCM-mx7-gSA4Q',  # TEDx
                'https://www.youtube.com/feeds/videos.xml?channel_id=UCVHFxqBqL2dG23UaS6s5XJA'   # Verge
            ],
            'business': [
                'https://www.youtube.com/feeds/videos.xml?channel_id=UCqK_GSMbpiV8spgD3ZGloSw',  # CNBC
                'https://www.youtube.com/feeds/videos.xml?channel_id=UCJ24N4O0bP7LGLBDvye7oCA',  # Bloomberg
                'https://www.youtube.com/feeds/videos.xml?channel_id=UCXIJgqnII2GOs4q7QqGQbQw'   # Reuters Business
            ]
        }
        
    def search_videos(self, query: str = 'latest news', max_results: int = 10) -> List[Dict]:
        """
        Search for videos using public sources
        
        Args:
            query: Search query
            max_results: Maximum number of results to return
            
        Returns:
            List of video data
        """
        return self._get_videos_from_public_sources(query, max_results)
    
    def _get_videos_from_public_sources(self, query: str, max_results: int) -> List[Dict]:
        """Get videos from public sources"""
        videos = []
        
        # Get videos from different categories based on query
        categories = ['news', 'technology', 'business']
        
        for category in categories:
            if len(videos) >= max_results:
                break
                
            category_videos = self._get_category_videos(category, max_results // len(categories))
            videos.extend(category_videos)
        
        return videos[:max_results]
    
    def _get_category_videos(self, category: str, max_results: int) -> List[Dict]:
        """Get videos from a specific category"""
        videos = []
        sources = self.video_sources.get(category, self.video_sources['news'])
        
        for source_url in sources:
            try:
                response = requests.get(source_url, timeout=10)
                response.raise_for_status()
                
                # Parse XML feed
                soup = BeautifulSoup(response.content, 'html5lib')
                entries = soup.find_all('entry')[:max_results]
                
                for entry in entries:
                    video_id = self._extract_video_id(entry)
                    if video_id:
                        video_data = {
                            'id': video_id,
                            'title': entry.find('title').text if entry.find('title') else 'No title',
                            'description': entry.find('media:description').text if entry.find('media:description') else 'No description',
                            'thumbnail': self._extract_thumbnail(entry),
                            'channelTitle': entry.find('author').find('name').text if entry.find('author') else 'Unknown Channel',
                            'publishedAt': self._parse_youtube_date(entry.find('published').text) if entry.find('published') else datetime.now().isoformat(),
                            'url': f"https://www.youtube.com/watch?v={video_id}",
                            'embedUrl': f"https://www.youtube.com/embed/{video_id}",
                            'duration': 'Unknown',
                            'viewCount': 0,
                            'likeCount': 0
                        }
                        videos.append(video_data)
                        
            except Exception as e:
                print(f"Error fetching from {source_url}: {e}")
                continue
        
        return videos
    
    def _extract_video_id(self, entry) -> Optional[str]:
        """Extract YouTube video ID from entry"""
        video_url = entry.find('link')['href'] if entry.find('link') else ''
        if video_url:
            # Extract video ID from YouTube URL
            match = re.search(r'v=([a-zA-Z0-9_-]+)', video_url)
            if match:
                return match.group(1)
        return None
    
    def _extract_thumbnail(self, entry) -> Optional[str]:
        """Extract thumbnail URL from entry"""
        # Try to get thumbnail from media group
        media_group = entry.find('media:group')
        if media_group:
            thumbnail = media_group.find('media:thumbnail')
            if thumbnail and thumbnail.get('url'):
                return thumbnail['url']
        
        # Return None instead of placeholder URL
        return None
    
    def _parse_youtube_date(self, date_str: str) -> str:
        """Parse YouTube date string to ISO format"""
        try:
            from email.utils import parsedate_to_datetime
            dt = parsedate_to_datetime(date_str)
            return dt.isoformat()
        except:
            return datetime.now().isoformat()
    
    def get_trending_videos(self, region_code: str = 'US', max_results: int = 10) -> List[Dict]:
        """Get trending videos from public sources"""
        return self._get_videos_from_public_sources('trending', max_results) 