import os
import requests
from flask import Flask, render_template, jsonify, request
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET_KEY", "dev-secret-change-me")

OPENWEATHER_API_KEY = os.environ.get("OPENWEATHER_API_KEY")
if not OPENWEATHER_API_KEY:
    import warnings
    warnings.warn(
        "OPENWEATHER_API_KEY is not set. Weather features will not work. "
        "Set it in a .env file or as an environment variable.",
        stacklevel=2,
    )

OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5/weather"


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat")
def chat():
    return render_template("chat.html")


@app.route("/stocks")
def stocks():
    return render_template("stocks.html")


@app.route("/news")
def news():
    return render_template("news.html")


@app.route("/api/weather")
def weather():
    if not OPENWEATHER_API_KEY:
        return jsonify({"error": "Weather API is not configured."}), 503

    lat = request.args.get("lat")
    lon = request.args.get("lon")

    if not lat or not lon:
        return jsonify({"error": "Missing lat/lon parameters"}), 400

    try:
        resp = requests.get(
            OPENWEATHER_BASE_URL,
            params={
                "lat": lat,
                "lon": lon,
                "appid": OPENWEATHER_API_KEY,
                "units": "imperial",
            },
            timeout=10,
        )
        resp.raise_for_status()
        data = resp.json()

        weather_data = {
            "city": data.get("name", "Unknown"),
            "country": data.get("sys", {}).get("country", ""),
            "temp": round(data.get("main", {}).get("temp", 0)),
            "feels_like": round(data.get("main", {}).get("feels_like", 0)),
            "humidity": data.get("main", {}).get("humidity", 0),
            "description": data.get("weather", [{}])[0].get("description", "").capitalize(),
            "icon": data.get("weather", [{}])[0].get("icon", "01d"),
            "wind_speed": round(data.get("wind", {}).get("speed", 0)),
            "visibility": round(data.get("visibility", 0) / 1609.34, 1),
        }
        return jsonify(weather_data)

    except requests.exceptions.RequestException:
        return jsonify({"error": "Unable to reach the weather service. Please try again later."}), 502


if __name__ == "__main__":
    debug = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(debug=debug, port=5000)
