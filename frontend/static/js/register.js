document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("register-form");
    const message = document.getElementById("auth-message");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const submit = form.querySelector("button");
        submit.disabled = true;
        message.textContent = "";

        try {
            const response = await fetch("/api/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: form.elements.username.value,
                    password: form.elements.password.value,
                }),
                credentials: "include",
            });

            if (response.ok) {
                window.location.href = "/practice";
                return;
            }

            message.textContent = "Das Konto konnte nicht erstellt werden. Prüfe deine Eingaben.";
        } catch {
            message.textContent = "Der Vokabeltrainer ist gerade nicht erreichbar. Versuche es erneut.";
        } finally {
            message.dataset.tone = "error";
            submit.disabled = false;
        }
    });
});
