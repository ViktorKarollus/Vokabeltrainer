from backend.database.lesson import add_lesson
from backend.database.vocab import add_vocab
STARTER_LESSON_NAME = "Englisch für Anfänger"
STARTER_VOCAB = [# (foreign word, native word)
    ("house", "Haus"),
    ("table", "Tisch"),
    ("hello", "Hallo"),
    ("dog", "Hund"),
    ("cat", "Katze"),
    ("water", "Wasser"),
    ("book", "Buch"),
    ("tree", "Baum"),
    ("friend", "Freund"),
    ("school", "Schule"),
]
def add_starter_lesson(username):# Adds the starter lesson, anything that already exists is left unchanged
    add_lesson(STARTER_LESSON_NAME, username)
    for word_foreign, word_native in STARTER_VOCAB:
        add_vocab(word_foreign, word_native, username, STARTER_LESSON_NAME)
