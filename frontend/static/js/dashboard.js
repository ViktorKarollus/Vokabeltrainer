import { checkAuth } from "./auth.js";
import { logout } from "./logout.js";

document.addEventListener("DOMContentLoaded", async () => {
    const user = await checkAuth();
    if (!user) return;

    document.getElementById("username-placeholder").textContent = user.username;
    logout();
});
