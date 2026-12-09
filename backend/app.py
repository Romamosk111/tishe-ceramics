
import os
import requests
from flask import Flask, request, jsonify, send_from_directory
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

app = Flask(__name__)

BOT_TOKEN = os.getenv("BOT_TOKEN")
CHAT_ID = os.getenv("CHAT_ID")


@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/style.css")
def styles():
    return send_from_directory(BASE_DIR, "style.css")


@app.route("/script.js")
def scripts():
    return send_from_directory(BASE_DIR, "script.js")


@app.route("/booking", methods=["POST"])
def booking():
    data = request.get_json(silent=True)

    if not data:
        return jsonify({
            "success": False,
            "message": "Нет данных"
        }), 400

    name = data.get("name", "").strip()
    phone = data.get("phone", "").strip()
    selected_class = data.get("selectedClass", "").strip()

    if not name or not phone or not selected_class:
        return jsonify({
            "success": False,
            "message": "Заполните все поля"
        }), 400

    telegram_message = (
        "🆕 НОВАЯ ЗАЯВКА — ТИШЕ\n\n"
        f"👤 Имя: {name}\n"
        f"📞 Телефон: {phone}\n"
        f"🏺 Мастер-класс: {selected_class}"
    )

    try:
        if not BOT_TOKEN or not CHAT_ID:
            raise ValueError("Не заданы BOT_TOKEN или CHAT_ID")

        response = requests.post(
            f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage",
            json={
                "chat_id": CHAT_ID,
                "text": telegram_message
            },
            timeout=10
        )

        response.raise_for_status()

        if not response.json().get("ok"):
            raise ValueError("Telegram не подтвердил отправку")

        return jsonify({
            "success": True,
            "message": "Заявка успешно отправлена!"
        })

    except Exception:
        app.logger.exception("Ошибка отправки заявки")

        return jsonify({
            "success": False,
            "message": "Не удалось отправить заявку. Попробуйте позже."
        }), 500


if __name__ == "__main__":
    app.run(debug=False, port=5000)
