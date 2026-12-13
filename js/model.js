export const state = {
    notes: [],
    editingNoteId: null,
    cropCatalog: [],
};

export const saveNotes = () => {
    const notesJson = JSON.stringify(state.notes);
    localStorage.setItem('farmNotes', notesJson);
};

export const loadNotes = () => {
    const notesJson = localStorage.getItem('farmNotes');

    if (notesJson === null) {
        return;
    }

    try {
        const savedNotes = JSON.parse(notesJson);

        if (!Array.isArray(savedNotes)) {
            throw new Error('ожидался массив заметок');
        }

        state.notes = savedNotes;
    } catch (error) {
        console.warn('не удалось прочитать сохранённые заметки', error);
    }
};

export const calculateNoteProfit = (note) => {
    if (note.revenue === null || note.expense === null) {
        return null;
    }

    return note.revenue - note.expense;
};
