const API_BASE = ["localhost", "127.0.0.1"].includes(location.hostname)
    ? "http://127.0.0.1:5000"
    : "";

const API_URL = `${API_BASE}/booking`;

// ЭЛЕМЕНТЫ ФОРМЫ

const form = document.getElementById("booking-form");
const nameInput = document.getElementById("client-name");
const phoneInput = document.getElementById("client-phone");
const classSelect = document.getElementById("client-class");
const message = document.getElementById("form-message");

// ОТПРАВКА ЗАЯВКИ НА СЕРВЕР

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const selectedClass = classSelect.value;

    if (!name || !phone || !selectedClass) {
        message.textContent = "Заполни все поля!";
        return;
    }

    const submitButton = form.querySelector("button");

    submitButton.disabled = true;
    submitButton.textContent = "Отправляем...";
    message.textContent = "";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                phone: phone,
                selectedClass: selectedClass
            })
        });

        const responseText = await response.text();

let result;

try {
    result = JSON.parse(responseText);
} catch {
    throw new Error(
        "Сервер вернул пустой или некорректный ответ: " +
        responseText.slice(0, 200)
    );
}

if (!response.ok) {
    throw new Error(result.message || "Ошибка сервера");
}

        if (!response.ok) {
            throw new Error(result.message || "Ошибка отправки");
        }

        message.textContent =
            "✓ " + result.message;

        form.reset();

   } catch (error) {
    message.textContent =
        error.message || "Неизвестная ошибка отправки";

    console.error("Ошибка заявки:", error);

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Отправить заявку ↗";
    }
});

// КНОПКИ МАСТЕР-КЛАССОВ

document.querySelectorAll(".book-button").forEach(button => {

    button.addEventListener("click", function() {

        classSelect.value = button.dataset.class;

        document.getElementById("booking").scrollIntoView({
            behavior: "smooth"
        });

    });

});

// МОБИЛЬНОЕ МЕНЮ

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

menuButton.addEventListener("click", function() {

    navigation.classList.toggle("open");

    const isOpen = navigation.classList.contains("open");

    menuButton.textContent = isOpen ? "✕" : "☰";
    menuButton.setAttribute("aria-expanded", isOpen);

});

navigation.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", function() {

        navigation.classList.remove("open");
        menuButton.textContent = "☰";
        menuButton.setAttribute("aria-expanded", "false");

    });

});

// АНИМАЦИИ ПРИ ПРОКРУТКЕ

const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
        }

    });

}, {
    threshold: 0.15
});

document.querySelectorAll(
    ".intro, .classes, .gallery, .booking"
).forEach(section => {

    section.classList.add("reveal");
    observer.observe(section);

});

// ===== МАГАЗИН TISHE =====

const savedCart = localStorage.getItem("tishe-cart");

const cart = savedCart ? JSON.parse(savedCart) : [];

const cartOverlay = document.getElementById("cart-overlay");
const openCartButton = document.getElementById("open-cart");
const closeCartButton = document.getElementById("close-cart");
const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const orderForm = document.getElementById("shop-order-form");
const orderMessage = document.getElementById("shop-order-message");

// ФИЛЬТРЫ ТОВАРОВ

document.querySelectorAll(".category-button").forEach(button => {
    button.addEventListener("click", () => {
        const category = button.dataset.category;

        document.querySelectorAll(".category-button").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        document.querySelectorAll(".product-card").forEach(product => {
            product.style.display =
                category === "all" || product.dataset.category === category
                    ? ""
                    : "none";
        });
    });
});

// ДОБАВЛЕНИЕ В КОРЗИНУ

document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", () => {
        const card = button.closest(".product-card");

        const name = button.dataset.product;
        const price = Number(button.dataset.price);

        const color = card.querySelector(".product-color")?.value || "Не выбран";
        const size = card.querySelector(".product-size")?.value || "Не выбран";

        const existingItem = cart.find(item =>
            item.name === name &&
            item.color === color &&
            item.size === size
        );

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                name,
                price,
                color,
                size,
                quantity: 1
            });
        }

        renderCart();

        button.textContent = "✓";
        setTimeout(() => {
            button.textContent = "+";
        }, 700);
    });
});

// ОТОБРАЖЕНИЕ КОРЗИНЫ

function renderCart() {localStorage.setItem("tishe-cart", JSON.stringify(cart));
    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = totalPrice.toLocaleString("ru-RU") + " ₽";

    if (cart.length === 0) {
        cartItemsContainer.innerHTML =
            '<p class="empty-cart">Пока здесь ничего нет.</p>';
        return;
    }

    cartItemsContainer.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <div class="cart-item-info">
                <strong>${item.name}</strong>
                <span>${item.color} · ${item.size}</span>
                <br>
                <span>${item.price.toLocaleString("ru-RU")} ₽ за штуку</span>
            </div>

            <div class="cart-item-actions">
                <button type="button" data-action="minus" data-index="${index}">−</button>
                <span>${item.quantity}</span>
                <button type="button" data-action="plus" data-index="${index}">+</button>
                <button type="button" class="cart-remove" data-action="remove" data-index="${index}">×</button>
            </div>
        </div>
    `).join("");
}

// ИЗМЕНЕНИЕ КОЛИЧЕСТВА И УДАЛЕНИЕ

cartItemsContainer.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const index = Number(button.dataset.index);
    const action = button.dataset.action;

    if (!cart[index]) return;

    if (action === "plus") {
        cart[index].quantity++;
    }

    if (action === "minus") {
        cart[index].quantity--;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
    }

    if (action === "remove") {
        cart.splice(index, 1);
    }

    renderCart();
});

// ОТКРЫТИЕ И ЗАКРЫТИЕ КОРЗИНЫ

function openCart() {
    cartOverlay.classList.add("open");
    document.body.classList.add("cart-open");
}

function closeCart() {
    cartOverlay.classList.remove("open");
    document.body.classList.remove("cart-open");
}

openCartButton.addEventListener("click", openCart);
closeCartButton.addEventListener("click", closeCart);

cartOverlay.addEventListener("click", event => {
    if (event.target === cartOverlay) {
        closeCart();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeCart();
    }
});

// ОФОРМЛЕНИЕ И ОТПРАВКА ЗАКАЗА

orderForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (cart.length === 0) {
        orderMessage.textContent = "Сначала добавь товары в корзину.";
        return;
    }

    const name = document.getElementById("order-name").value.trim();
    const phone = document.getElementById("order-phone").value.trim();
    const delivery = document.getElementById("order-delivery").value;

    if (!name || !phone || !delivery) {
        orderMessage.textContent = "Заполни все поля.";
        return;
    }

    const submitButton = orderForm.querySelector(".checkout-button");

    submitButton.disabled = true;
    submitButton.textContent = "Отправляем...";
    orderMessage.textContent = "";

    try {
        const response = await fetch(`${API_BASE}/shop-order`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                phone,
                delivery,
                items: cart.map(item => ({
                    name: item.name,
                    price: item.price,
                    color: item.color,
                    size: item.size,
                    quantity: item.quantity
                }))
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Ошибка отправки заказа.");
        }

        orderMessage.textContent = "✓ " + result.message;

        cart.length = 0;
        renderCart();
        orderForm.reset();

    } catch (error) {
        orderMessage.textContent =
            error.message || "Не удалось отправить заказ.";

        console.error("Ошибка заказа:", error);

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Оформить заказ ↗";
    }
});

renderCart();