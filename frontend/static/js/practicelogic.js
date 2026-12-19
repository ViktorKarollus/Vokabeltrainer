const starterVocabulary = [
    { word_native: "Haus", word_foreign: "house" },
    { word_native: "Hund", word_foreign: "dog" },
    { word_native: "Apfel", word_foreign: "apple" },
    { word_native: "Wasser", word_foreign: "water" },
    { word_native: "Buch", word_foreign: "book" },
];

const practiceList = [];
let currentIndex = null;
let isStarter = false;
let submitting = false;
let view;

export function initPractice(username) {
    view = {
        form: document.getElementById("practice-form"),
        word: document.getElementById("vocab-placeholder"),
        answer: document.getElementById("vocab-solution"),
        feedback: document.getElementById("feedback"),
        state: document.getElementById("practice-state"),
        stateText: document.getElementById("practice-state-text"),
        start: document.getElementById("start-practice"),
        language: document.getElementById("practice-language"),
        type: document.getElementById("session-type"),
        progress: document.getElementById("practice-progress"),
        progressText: document.getElementById("progress-text"),
        progressBar: document.getElementById("progress-bar"),
        actions: document.getElementById("session-actions"),
        restart: document.getElementById("restart-practice"),
        clear: document.getElementById("clear-lesson"),
        example: document.getElementById("load-example"),
    };

    view.form.addEventListener("submit", (event) => submitAnswer(event, username));
    view.start.addEventListener("click", restartRound);
    view.restart.addEventListener("click", restartRound);
    view.clear.addEventListener("click", () => {
        practiceList.length = 0;
        isStarter = false;
        prepareRound(null);
        view.example.focus();
    });
    view.example.addEventListener("click", () => loadStarter(true));

    loadStarter();
}

function loadStarter(focusAnswer = false) {
    practiceList.splice(0, practiceList.length, ...starterVocabulary);
    isStarter = true;
    startRound(focusAnswer);
}

function startRound(focusAnswer) {
    prepareRound(0);
    if (focusAnswer) view.answer.focus();
}

function restartRound() {
    if (isStarter) {
        loadStarter(true);
    } else {
        startRound(true);
    }
}

function prepareRound(index) {
    currentIndex = index;
    view.answer.value = "";
    showFeedback("");
    renderPractice();
}

function showFeedback(text, tone = "") {
    view.feedback.textContent = text;
    view.feedback.dataset.tone = tone;
}

function renderPractice() {
    const total = practiceList.length;
    const vocabulary = practiceList[currentIndex];
    const complete = currentIndex !== null && currentIndex >= total;

    view.form.hidden = !vocabulary;
    view.state.hidden = Boolean(vocabulary);
    view.start.hidden = !total;
    view.start.textContent = complete ? "Erneut üben" : "Übung starten";

    if (vocabulary) {
        if (view.word.textContent !== vocabulary.word_native) {
            view.word.textContent = vocabulary.word_native;
        }
    } else if (complete) {
        view.stateText.textContent = "Runde abgeschlossen!";
    } else if (total) {
        view.stateText.textContent = total === 1 ? "1 Vokabel ist bereit." : `${total} Vokabeln sind bereit.`;
    } else {
        view.stateText.textContent = "Lade eine Lektion oder starte die Beispielrunde.";
    }

    view.type.hidden = !total;
    view.type.textContent = isStarter ? "Beispielrunde" : "Eigene Lektionen";
    view.language.hidden = !total;
    view.language.textContent = isStarter ? "Deutsch → Englisch" : "Deutsch → Fremdsprache";
    view.progress.hidden = currentIndex === null;
    view.progressBar.max = total || 1;
    view.progressBar.value = currentIndex ?? 0;
    view.progressText.textContent = complete
        ? `${total} von ${total} Karten abgeschlossen`
        : `Karte ${(currentIndex ?? 0) + 1} von ${total}`;

    view.actions.hidden = false;
    view.restart.hidden = !vocabulary || currentIndex === 0;
    view.clear.hidden = !total;
    view.example.hidden = isStarter;
}

function setSubmitting(value) {
    submitting = value;
    view.form.querySelector("button").disabled = value;
    view.restart.disabled = value;
    view.clear.disabled = value;
    view.example.disabled = value;
}

async function submitAnswer(event, username) {
    event.preventDefault();
    const vocabulary = practiceList[currentIndex];
    if (submitting || !vocabulary) return;

    const correct = view.answer.value.trim().toLowerCase() === vocabulary.word_foreign.toLowerCase();
    setSubmitting(true);

    try {
        if (!isStarter) {
            await fetch("/api/vocab/answer", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    word_foreign: vocabulary.word_foreign,
                    username,
                    lesson_name: vocabulary.lesson_name,
                    correct,
                }),
            });
        }

        if (!correct) practiceList.push(vocabulary);
        currentIndex++;
        view.answer.value = "";
        showFeedback(correct ? "Richtig!" : `Richtige Antwort: ${vocabulary.word_foreign}`, correct ? "" : "error");
        renderPractice();
        if (view.form.hidden) {
            view.start.focus();
        } else {
            view.answer.focus();
        }
    } catch {
        showFeedback("Die Antwort konnte nicht gespeichert werden. Versuche es erneut.", "error");
    } finally {
        setSubmitting(false);
    }
}

export function makePracticeList(vocabs) {
    if (!vocabs.length) return 0;

    const wasStarter = isStarter;
    const wasComplete = currentIndex !== null && currentIndex >= practiceList.length;
    if (isStarter) {
        practiceList.length = 0;
        isStarter = false;
    }

    const previousLength = practiceList.length;
    for (const vocabulary of vocabs) {
        if (!practiceList.some(word => word.word_foreign === vocabulary.word_foreign)) {
            practiceList.push(vocabulary);
        }
    }
    const added = practiceList.length - previousLength;
    if (wasStarter || (wasComplete && added)) {
        prepareRound(null);
    } else {
        renderPractice();
    }
    return added;
}
