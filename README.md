# Latest News Dashboard

A modern, responsive web application that aggregates the latest news and YouTube videos from public RSS feeds. Built with Flask, BeautifulSoup, and modern CSS.

## Features

- **Real-time News**: Fetches latest news from public RSS feeds (BBC, CNN, Reuters, etc.)
- **YouTube Videos**: Displays recent videos from popular YouTube channels
- **Category Filtering**: Browse news by category (General, Technology, Business, Sports, Health)
- **Search Functionality**: Search across news and videos
- **Responsive Design**: Modern, mobile-friendly interface
- **No API Keys Required**: Uses only public RSS feeds and YouTube feeds

## Screenshots

The dashboard features a clean, modern interface with:
- Gradient background with glassmorphism effects
- Card-based layout for news and videos
- Category tabs for easy navigation
- Search functionality
- Responsive design for all devices

## Technology Stack

- **Backend**: Python Flask
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Data Sources**: RSS feeds, YouTube feeds
- **Parsing**: BeautifulSoup, feedparser
- **Styling**: Custom CSS with modern design patterns

## Installation

### Prerequisites

- Python 3.12+ (recommended for compatibility)
- pip

### Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd latest_news
   ```

2. **Create a virtual environment**
   ```bash
   python3.12 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the application**
   ```bash
   python app.py
   ```

5. **Access the application**
   Open your browser and navigate to `http://localhost:3000`

## Project Structure

```
latest_news/
├── app.py                 # Main Flask application
├── news_collector.py      # News RSS feed collector
├── youtube_collector.py   # YouTube feed collector
├── requirements.txt       # Python dependencies
├── Procfile              # Deployment configuration
├── templates/
│   └── index.html        # Main dashboard template
├── static/
│   ├── css/
│   │   └── style.css     # Custom styles
│   ├── js/
│   │   └── script.js     # Frontend JavaScript
│   └── img/
│       └── placeholder.png # Placeholder image
└── README.md
```

## API Endpoints

- `GET /` - Main dashboard page
- `GET /api/news?category=<category>` - Get news by category
- `GET /api/videos` - Get latest videos
- `GET /api/search?q=<query>` - Search news and videos

## Data Sources

### News Sources
- BBC News RSS
- CNN RSS
- Reuters RSS
- TechCrunch RSS
- Wired RSS
- And more...

### YouTube Sources
- BBC News YouTube
- CNN YouTube
- Marques Brownlee (Tech)
- TEDx
- CNBC
- Bloomberg

## Features in Detail

### News Categories
- **General**: World news, politics, current events
- **Technology**: Tech news, gadgets, software
- **Business**: Financial news, markets, economy
- **Sports**: Sports news and updates
- **Health**: Medical news, health updates

### Search Functionality
- Search across all news articles and videos
- Real-time results
- Clean search interface

### Responsive Design
- Mobile-first approach
- Works on all screen sizes
- Touch-friendly interface

## Deployment

### Local Development
```bash
python app.py
```

### Production Deployment
The app includes a `Procfile` for easy deployment to platforms like Heroku:

```bash
# Set environment variables
export PORT=3000

# Run the application
python app.py
```

## Environment Variables

- `PORT`: Server port (default: 3000)
- `FLASK_ENV`: Environment mode (development/production)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- RSS feed providers for making their content publicly available
- YouTube for providing public RSS feeds
- Flask community for the excellent web framework
- BeautifulSoup and feedparser developers

## Troubleshooting

### Common Issues

1. **Python 3.13 Compatibility**: Use Python 3.12 for best compatibility
2. **Feed Loading Issues**: Some RSS feeds may be temporarily unavailable
3. **Image Loading**: The app uses inline SVG placeholders for missing images

### Performance Tips

- The app caches RSS feed responses
- Images are loaded asynchronously
- Placeholder images are generated inline to reduce HTTP requests

## Future Enhancements

- [ ] Add more news sources
- [ ] Implement caching for better performance
- [ ] Add user preferences and customization
- [ ] Include more video platforms
- [ ] Add dark mode toggle
- [ ] Implement real-time updates 