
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

def send_telegram_message(message):
    if not BOT_TOKEN or not CHAT_ID:
        raise ValueError("Не заполнены BOT_TOKEN или CHAT_ID в .env")

    response = requests.post(
        f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage",
        json={
            "chat_id": CHAT_ID,
            "text": message
        },
        timeout=10
    )

    response.raise_for_status()

    if not response.json().get("ok"):
        raise ValueError("Telegram не подтвердил отправку")

@app.route("/")
def home():
    return "TISHE SERVER IS RUNNING!"

# ЗАЯВКИ НА МАСТЕР-КЛАССЫ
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
        send_telegram_message(telegram_message)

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

# ЗАКАЗЫ ИЗ МАГАЗИНА
@app.route("/shop-order", methods=["POST"])
def shop_order():
    data = request.get_json()

    if not data:
        return jsonify({
            "success": False,
            "message": "Нет данных"
        }), 400

    name = str(data.get("name", "")).strip()
    phone = str(data.get("phone", "")).strip()
    delivery = str(data.get("delivery", "")).strip()
    items = data.get("items", [])

    if not name or not phone or not delivery or not items:
        return jsonify({
            "success": False,
            "message": "Заполните все поля и добавьте товары"
        }), 400

    if not isinstance(items, list) or len(items) > 30:
        return jsonify({
            "success": False,
            "message": "Некорректный список товаров"
        }), 400

    order_lines = []
    total = 0

    try:
        for item in items:
            title = str(item.get("name", "Товар")).strip()
            color = str(item.get("color", "Не выбран")).strip()
            size = str(item.get("size", "Не выбран")).strip()
            price = int(item.get("price", 0))
            quantity = int(item.get("quantity", 0))

            if price < 0 or quantity < 1 or quantity > 99:
                raise ValueError("Некорректная цена или количество")

            subtotal = price * quantity
            total += subtotal

            order_lines.append(
                f"• {title}\n"
                f"  Цвет: {color} | Размер: {size}\n"
                f"  {price} ₽ × {quantity} = {subtotal} ₽"
            )

        telegram_message = (
            "🛍 НОВЫЙ ЗАКАЗ — ТИШЕ\n\n"
            f"👤 Имя: {name}\n"
            f"📞 Телефон: {phone}\n"
            f"🚚 Получение: {delivery}\n\n"
            "ТОВАРЫ:\n"
            + "\n\n".join(order_lines)
            + f"\n\n💰 ИТОГО: {total} ₽"
        )

        send_telegram_message(telegram_message)

        return jsonify({
            "success": True,
            "message": "Заказ отправлен! Мы скоро свяжемся с вами."
        })

    except Exception:
        app.logger.exception("Ошибка отправки заказа в Telegram")

        return jsonify({
            "success": False,
            "message": "Не удалось отправить заказ. Попробуйте позже."
        }), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)