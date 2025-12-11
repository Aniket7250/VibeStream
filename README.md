# VibeStream Music Player PWA v1.0.0

VibeStream is a modern, Spotify-inspired music streaming Progressive Web App (PWA) that allows you to stream and download free indie music from Jamendo. Built with vanilla JavaScript for maximum performance and zero dependencies.

## Features ✨

- 🎧 **Free Music Streaming** - Access 500,000+ indie tracks from Jamendo
- 📱 **Cross-Platform** - Works on iPhone, Android, Windows, Mac, Linux
- ⬇️ **Offline Downloads** - Download tracks for offline listening
- 🎨 **Premium UI** - Spotify-inspired dark/light themes
- 🔍 **Smart Search** - Find tracks, albums, and artists instantly
- ❤️ **Liked Songs** - Save your favorite tracks
- 📋 **Playlists** - Create and manage custom playlists
- 🔀 **Shuffle & Repeat** - Full playback controls
- 📲 **Installable** - Install as an app on any device
- 🌙 **Dark/Light Mode** - Beautiful themes for any preference

## Installation

### For Users

#### On iPhone/iPad:
1. Open Safari and navigate to the app URL
2. Tap the **Share** button (square with arrow)
3. Scroll down and tap **Add to Home Screen**
4. Tap **Add** to install
5. Launch from your home screen!

#### On Android:
1. Open Chrome and navigate to the app URL
2. Tap the menu (three dots)
3. Tap **Add to Home screen** or **Install app**
4. Tap **Install**
5. Launch from your app drawer!

#### On Desktop (Chrome/Edge):
1. Navigate to the app URL
2. Click the install icon (⊕) in the address bar
3. Click **Install**
4. Launch from your applications!

### For Developers

1. **Clone or download this repository**

```bash
cd /path/to/project
```

2. **Serve the files**

You need a local web server (Service Workers require HTTPS or localhost):

```bash
# Option 1: Python
python3 -m http.server 8000

# Option 2: Node.js http-server
npx http-server -p 8000

# Option 3: PHP
php -S localhost:8000
```

3. **Open in browser**

Navigate to http://localhost:8000

## Project Structure

```
Spotify-mod/
├── index.html              # Main HTML file
├── manifest.json           # PWA manifest
├── service-worker.js       # Service Worker for offline support
├── css/
│   ├── design-system.css   # Design tokens and utilities
│   ├── main.css           # Main layout styles
│   └── components.css     # Reusable components
├── js/
│   ├── config.js          # App configuration
│   ├── app.js             # Main app controller
│   ├── api/
│   │   └── jamendo.js     # Jamendo API integration
│   ├── player/
│   │   ├── audio-engine.js       # Audio playback engine
│   │   └── playlist-manager.js   # Playlist management
│   ├── storage/
│   │   └── db.js          # IndexedDB wrapper
│   ├── download/
│   │   └── download-manager.js   # Download handling
│   └── ui/
│       ├── notifications.js      # Toast notifications
│       ├── player-ui.js         # Player controls
│       ├── library-view.js      # Library display
│       ├── search-view.js       # Search interface
│       └── downloads-view.js    # Downloads view
└── README.md
```

## Technology Stack

- **Frontend**: Vanilla JavaScript, CSS3, HTML5
- **API**: Jamendo Music API (free, legal music)
- **Storage**: IndexedDB for offline tracks
- **PWA**: Service Workers, Web App Manifest
- **Audio**: HTML5 Audio API, Media Session API

## API Configuration

The app uses Jamendo's public API. The client ID is already configured in `js/config.js`. For production use or higher rate limits:

1. Sign up at [Jamendo Developer Portal](https://developer.jamendo.com/)
2. Create an app and get your client ID
3. Update `CONFIG.API.CLIENT_ID` in `js/config.js`

## Features in Detail

### Offline Support
- Downloads are stored in IndexedDB
- Automatic cache management
- Works completely offline after installation
- Offline-first architecture

### Playback Controls
- Play, pause, next, previous
- Shuffle and repeat modes
- Volume control
- Seek/scrub functionality
- Queue management

### Media Session API
- Lock screen controls on mobile
- System media controls integration
- Background playback support

### Responsive Design
- Mobile-first approach
- Tablet optimization
- Desktop layouts
- Touch-friendly controls

## Browser Support

- ✅ Chrome/Edge (Desktop & Mobile)
- ✅ Safari (iOS 11.3+, macOS)
- ✅ Firefox (Desktop & Mobile)
- ✅ Samsung Internet
- ❌ IE11 (not supported)

## Known Limitations

1. **Music Library**: Only indie/Creative Commons music from Jamendo (no mainstream commercial artists)
2. **API Limits**: 35,000 requests/month on free tier
3. **Storage**: Limited by device storage quotas
4. **Streaming Quality**: Depends on Jamendo's available formats

## Future Enhancements

- [ ] Social features (share playlists)
- [ ] Lyrics display
- [ ] Equalizer
- [ ] Crossfade between tracks
- [ ] Import/export playlists
- [ ] Statistics and listening history
- [ ] Recommendations algorithm

## License 📄

**Source Available / Non-Commercial**

This project is licensed under the **Polyform Noncommercial License 1.0.0**.

- ✅ **Free for Personal Use**: You are free to modify and use this software for personal, non-commercial purposes.
- 🚫 **Commercial Use Restricted**: Any commercial use (selling the app, using it for business, etc.) requires a specific commercial license and royalty agreement.

See [LICENSE.md](LICENSE.md) for full details. Music content is provided by Jamendo under Creative Commons licenses. Respect artist licensing when using downloaded content.

## Credits

- **Music**: [Jamendo](https://www.jamendo.com/) - Free music platform
- **Fonts**: Google Fonts (Inter, Outfit)
- **Design Inspiration**: Spotify

## Support

For issues or questions:
- Check browser console for errors
- Ensure JavaScript is enabled
- Clear cache and reload
- Try incognito/private mode
- Check internet connection

---

**Made with ❤️ for music lovers everywhere**

Enjoy your music! 🎉
