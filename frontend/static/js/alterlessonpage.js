import { deleteLesson } from "./lessons.js";
import { checkAuth } from "./auth.js";
import { initVocab, loadCsv } from "./vocab.js";

document.addEventListener("DOMContentLoaded", async () => {
    const user = await checkAuth();
    if (!user) return;

    const lessonName = localStorage.getItem("lessonName");
    if (lessonName) document.getElementById("lesson-title").textContent = lessonName;

    deleteLesson();
    initVocab();
    document.getElementById("uploadBtn").addEventListener("click", loadCsv);
});
