import os
import requests
from flask import Flask, render_template, jsonify, request
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET_KEY", "dev-secret-change-me")

OPENWEATHER_API_KEY = os.environ.get("OPENWEATHER_API_KEY", "24263e416027d18d8cefe79cb6ddc06e")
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

    except requests.exceptions.RequestException as e:
        return jsonify({"error": f"Weather API error: {str(e)}"}), 502


if __name__ == "__main__":
    app.run(debug=True, port=5000)
