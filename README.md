# ◈ Stratus — Weather App

A modern, production-ready weather web application built with **HTML5, CSS3, and Vanilla JavaScript**. Fetches real-time weather data from the OpenWeatherMap API.

---

## 🌐 Live Demo

👉 **[View Live Site](https://akshay42github.github.io/PRODIGY_WD_05/)**


## ✨ Features

- 🌍 **Geolocation** — Automatically detect your current location
- 🔍 **City Search** — Search weather by any city name
- 📊 **Detailed Stats** — Temperature, Feels Like, Humidity, Wind Speed, Pressure, Visibility, Sunrise & Sunset
- 🕓 **Recent Searches** — Last 5 cities saved in localStorage
- 🌙 **Dark / Light Mode** — Toggle and persists across sessions
- ⚡ **Condition Theming** — Card accent colors change based on weather (sunny, rainy, snowy, etc.)
- 📱 **Fully Responsive** — Desktop, Tablet, Mobile
- 🚀 **No Build Step** — Pure HTML/CSS/JS, works directly in a browser

---

## 🗂️ Project Structure

```
weather-app/
├── index.html      → Main UI structure
├── style.css       → Styling, animations, responsive layout
├── script.js       → API logic, geolocation, error handling
├── README.md       → Documentation
├── .gitignore      → Git ignore file
└── assets/
    └── icons/      → (reserved for custom icons)
```

---

## 🚀 Getting Started

### 1. Get a Free API Key

1. Visit [openweathermap.org](https://openweathermap.org/api)
2. Sign up for a free account
3. Navigate to **API Keys** in your dashboard
4. Copy your API key (may take up to 2 hours to activate)

### 2. Run the Project

No installation or build step required.

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/weather-app.git
cd weather-app

# Open in browser
open index.html
# or just double-click index.html
```

### 3. Enter Your API Key

When you first open the app, a modal will prompt you to enter your OpenWeatherMap API key. The key is stored **only in your browser's localStorage** — it is never sent anywhere except the OpenWeatherMap API.

---

## 🌐 Deploy to GitHub Pages

1. Push the project to a GitHub repository
2. Go to **Settings → Pages**
3. Under **Source**, select `main` branch and `/ (root)` folder
4. Click **Save**
5. Your app will be live at:

```
https://YOUR_USERNAME.github.io/weather-app
```

---

## 📡 API Reference

This app uses the [OpenWeatherMap Current Weather API](https://openweathermap.org/current).

**Endpoint used:**
```
GET https://api.openweathermap.org/data/2.5/weather
  ?q={city_name}
  &appid={API_KEY}
  &units=metric
```

**Free tier limits:** 60 calls/minute, 1,000,000 calls/month

---

## 📸 Screenshots

> *(Add screenshots here after deployment)*

---

## 🛠️ Tech Stack

| Technology | Usage |
|---|---|
| HTML5 | Structure & semantics |
| CSS3 | Glassmorphism design, animations, responsive layout |
| Vanilla JavaScript (ES6+) | API calls, DOM manipulation, localStorage |
| OpenWeatherMap API | Real-time weather data |
| Google Fonts | Syne, DM Mono, DM Sans |

---

## 📄 License

MIT License — free to use, modify, and distribute.
