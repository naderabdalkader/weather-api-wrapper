# Weather API Wrapper

Raw Node.js weather API wrapping Visual Crossing, with in-memory cache (expires 30s past the next hour), per-IP rate limiting, and error handling (400/404/502/429).

## Run

Create a `.env` file with `WEATHER_API_KEY=your_key`, then:

```
node server.js
```

GET http://localhost:3000/weather?city=cairo
