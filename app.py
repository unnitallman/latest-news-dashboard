from flask import Flask, render_template, jsonify, request
from news_collector import NewsCollector
from youtube_collector import YouTubeCollector
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Initialize collectors
news_collector = NewsCollector()
youtube_collector = YouTubeCollector()

@app.route('/')
def index():
    """Main dashboard page"""
    return render_template('index.html')

@app.route('/api/news')
def get_news():
    """API endpoint to get latest news"""
    try:
        category = request.args.get('category', 'general')
        country = request.args.get('country', 'us')
        page_size = int(request.args.get('page_size', 20))
        
        news = news_collector.get_latest_news(category, country, page_size)
        return jsonify({'success': True, 'articles': news})
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/videos')
def get_videos():
    """API endpoint to get latest videos"""
    try:
        query = request.args.get('query', 'latest news')
        max_results = int(request.args.get('max_results', 10))
        
        videos = youtube_collector.search_videos(query, max_results)
        return jsonify({'success': True, 'videos': videos})
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/search')
def search_content():
    """API endpoint to search for news and videos"""
    try:
        query = request.args.get('q', '')
        if not query:
            return jsonify({'success': False, 'error': 'Query parameter required'}), 400
        
        # Get news and videos for the search query
        news = news_collector.search_news(query, 10)
        videos = youtube_collector.search_videos(query, 10)
        
        return jsonify({
            'success': True,
            'news': news,
            'videos': videos
        })
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

if __name__ == '__main__':
    # Get port from environment variable or default to 3000
    port = int(os.environ.get('PORT', 3000))
    
    # Run the app
    app.run(host='0.0.0.0', port=port, debug=True) 