
import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

BOT_TOKEN = os.getenv("BOT_TOKEN")
CHAT_ID = os.getenv("CHAT_ID")


@app.route("/")
def home():
    return "TISHE SERVER IS RUNNING!"


@app.route("/booking", methods=["POST"])
def booking():
    data = request.get_json()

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
            raise ValueError("Не заполнены BOT_TOKEN или CHAT_ID в .env")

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

        print("Заявка успешно отправлена в Telegram!")

        return jsonify({
            "success": True,
            "message": "Заявка успешно отправлена!"
        })

    except Exception:
        app.logger.exception("Ошибка отправки заявки в Telegram")

        return jsonify({
            "success": False,
            "message": "Не удалось отправить заявку. Попробуйте позже."
        }), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
