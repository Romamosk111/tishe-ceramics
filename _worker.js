
export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const path = url.pathname;

        // Обычные страницы сайта продолжают загружаться
        if (path !== "/booking" && path !== "/shop-order") {
            return env.ASSETS.fetch(request);
        }

        if (request.method !== "POST") {
            return Response.json(
                { message: "Метод не поддерживается" },
                { status: 405 }
            );
        }

        if (!env.BOT_TOKEN || !env.CHAT_ID) {
            return Response.json(
                { message: "Сервер не настроен: отсутствуют данные Telegram" },
                { status: 500 }
            );
        }

        try {
            const data = await request.json();
            let text = "";

            if (path === "/booking") {
                const { name, phone, selectedClass } = data;

                if (!name || !phone || !selectedClass) {
                    return Response.json(
                        { message: "Заполни все поля" },
                        { status: 400 }
                    );
                }

                text =
                    "🧑‍🎨 НОВАЯ ЗАПИСЬ НА МАСТЕР-КЛАСС\n\n" +
                    "Имя: " + name + "\n" +
                    "Телефон: " + phone + "\n" +
                    "Мастер-класс: " + selectedClass;
            }

            if (path === "/shop-order") {
                const { name, phone, delivery, items } = data;

                if (!name || !phone || !delivery ||
                    !Array.isArray(items) || items.length === 0) {
                    return Response.json(
                        { message: "Некорректные данные заказа" },
                        { status: 400 }
                    );
                }

                const total = items.reduce(
                    (sum, item) =>
                        sum + Number(item.price) * Number(item.quantity),
                    0
                );

                text =
                    "🛍 НОВЫЙ ЗАКАЗ TISHE\n\n" +
                    "Имя: " + name + "\n" +
                    "Телефон: " + phone + "\n" +
                    "Доставка: " + delivery + "\n\n" +
                    "ТОВАРЫ:\n" +
                    items.map(item =>
                        "• " + item.name +
                        " | " + item.color +
                        " | " + item.size +
                        " | " + item.quantity + " шт."
                    ).join("\n") +
                    "\n\nИТОГО: " + total.toLocaleString("ru-RU") + " ₽";
            }

            const telegramResponse = await fetch(
                `https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        chat_id: env.CHAT_ID,
                        text: text
                    })
                }
            );

            const telegramResult = await telegramResponse.json();

            if (!telegramResponse.ok || !telegramResult.ok) {
                throw new Error("Telegram не принял сообщение");
            }

            return Response.json({
                message: "Заявка успешно отправлена!"
            });

        } catch (error) {
            console.error("Ошибка:", error);

            return Response.json(
                { message: error.message || "Ошибка сервера" },
                { status: 500 }
            );
        }
    }
};