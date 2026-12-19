import { checkAuth } from "./auth.js";
import { initLessons } from "./lessons.js";
import { initPractice } from "./practicelogic.js";

document.addEventListener("DOMContentLoaded", async () => {
    const user = await checkAuth();
    if (!user) return;

    initPractice(user.username);
    initLessons();
});
