import { checkAuth } from "./auth.js";
import { loadVocabsOfLesson } from "./vocab.js";
import { makePracticeList } from "./practicelogic.js";

export function initLessons() {
    document.getElementById("add-lesson-form").addEventListener("submit", addLesson);
    loadLessons();
}

function showLessonFeedback(text, tone = "", showTrainingLink = false) {
    const feedback = document.getElementById("lessons-feedback");
    feedback.textContent = text;
    feedback.dataset.tone = tone;
    document.getElementById("back-to-training").hidden = !showTrainingLink;
}

async function addLesson(event) {
    event.preventDefault();
    const user = await checkAuth();
    if (!user) return;

    const lessonInput = document.getElementById("lesson-name");
    const response = await fetch(`/api/users/${user.username}/lessons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ lesson_name: lessonInput.value }),
    });

    if (response.ok) {
        lessonInput.value = "";
        showLessonFeedback("Lektion erstellt. Unter „Bearbeiten“ kannst du Vokabeln hinzufügen.");
        loadLessons();
    } else {
        showLessonFeedback("Die Lektion konnte nicht erstellt werden.", "error");
    }
}

async function loadLessons() {
    const user = await checkAuth();
    if (!user) return;

    const response = await fetch(`/api/users/${user.username}/lessons`, {
        credentials: "include",
    });
    const empty = document.getElementById("lessons-empty");
    if (!response.ok) {
        empty.hidden = false;
        empty.textContent = "Die Lektionen konnten nicht geladen werden.";
        return;
    }

    const lessons = await response.json();
    const list = document.getElementById("lessons-list");
    empty.hidden = lessons.length > 0;
    empty.textContent = "Du hast noch keine eigenen Lektionen.";
    list.replaceChildren(...lessons.map(createLessonRow));
}

function createLessonRow(lesson) {
    const item = document.createElement("li");
    const title = document.createElement("span");
    title.className = "item-title";
    title.textContent = lesson.lesson_name;

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "button button-text";
    edit.textContent = "Bearbeiten";
    edit.setAttribute("aria-label", `Lektion ${lesson.lesson_name} bearbeiten`);
    edit.addEventListener("click", () => {
        localStorage.setItem("lessonName", lesson.lesson_name);
        window.location.href = "/alterlesson";
    });

    const load = document.createElement("button");
    load.type = "button";
    load.className = "button button-secondary";
    load.textContent = "Laden";
    load.setAttribute("aria-label", `Lektion ${lesson.lesson_name} zum Üben laden`);
    load.addEventListener("click", async () => {
        load.disabled = true;
        try {
            localStorage.setItem("lessonName", lesson.lesson_name);
            const vocabulary = await loadVocabsOfLesson(lesson.lesson_name);
            if (!vocabulary) {
                showLessonFeedback("Die Vokabeln konnten nicht geladen werden.", "error");
            } else if (vocabulary.length === 0) {
                showLessonFeedback("Diese Lektion enthält noch keine Vokabeln.");
            } else {
                const count = makePracticeList(vocabulary);
                const message = count === 0
                    ? "Diese Vokabeln sind bereits in der Übung."
                    : count === 1 ? "1 Vokabel geladen." : `${count} Vokabeln geladen.`;
                showLessonFeedback(message, "", true);
            }
        } catch {
            showLessonFeedback("Die Vokabeln konnten nicht geladen werden.", "error");
        } finally {
            load.disabled = false;
        }
    });

    actions.append(edit, load);
    item.append(title, actions);
    return item;
}

export async function deleteLesson() {
    const deleteButton = document.getElementById("delete-lesson");
    const user = await checkAuth();
    if (!user) return;

    const lessonName = localStorage.getItem("lessonName");
    deleteButton.addEventListener("click", async () => {
        await fetch(`/api/users/${user.username}/lessons/${lessonName}`, {
            method: "DELETE",
            credentials: "include",
        });
        window.location.href = "/practice";
    });
}
