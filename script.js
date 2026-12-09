
const API_URL = "/booking";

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
