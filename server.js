const http = require("http");
const app = http;
const port = 3000;
const cache = new Map();
const limits = new Map();
process.loadEnvFile();
const server = app.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost:3000");
  const city = url.searchParams.get("city");
  const ip = req.socket.remoteAddress
  let record = limits.get(ip)
  const now = Date.now()
  if(!record || now - record.windowStart > 60000){
    limits.set(ip,{count:1,windowStart:now})
  }else if(record.count >= 10){
    res.statusCode = 429
    res.end("too many requests");
    return;
  }else{
    record.count++
  }
  if (!city) {
    res.statusCode = 400;
    res.end("please insert a city");
    return res;
  }
  if (req.method === "GET" && url.pathname === "/") {
    res.end("server is responding");
  } else if (req.method === "GET" && url.pathname === "/weather") {
    async function getWeather() {
      try {
        const expiry = new Date();
        expiry.setMinutes(60, 30);
        const response = await fetch(
          `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${city}?unitGroup=metric&key=${process.env.WEATHER_API_KEY}&contentType=json`,
        );
        if (!response.ok) {
          res.statusCode = 404;
          res.end("city not found");
          return;
        }
        const data = await response.json();
        res.writeHead(200, { "Content-Type": "application/json" });
        const result = {
          city: data.resolvedAddress,
          temperature: data.currentConditions.temp,
          conditions: data.currentConditions.conditions,
          humidity: data.currentConditions.humidity,
          windSpeed: data.currentConditions.windspeed,
        };
        res.end(JSON.stringify(result));
        cache.set(city.toLowerCase(), {
          data: result,
          expiresAt: expiry.getTime(),
        });
      } catch (error) {
        res.statusCode = 502;
      }
    }
    const cached = cache.get(city.toLowerCase());
    if (cached && cached.expiresAt > Date.now()) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ...cached.data, source: "cache" }));
      console.log("bad request");
    } else {
      getWeather();
    }
  }
});
server.listen(port, () => {
  console.log("server is on http://localhost:3000/weather");
});
