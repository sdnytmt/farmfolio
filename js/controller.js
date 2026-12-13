import { state, saveNotes, loadNotes, calculateNoteProfit } from './model.js';
import { addNoteFields, renderNoteList, renderCropOptions, showCropCatalogError } from './view.js';

const newNoteForm = document.getElementById('note-form');

const readOptionalNumber = (value) => (value === '' ? null : Number(value));

const readValidatedNoteForm = (form) => {
    const fields = new FormData(form);
    const cropName = fields.get('crop-name').trim();

    if (cropName === '') {
        alert('введите название');
        return null;
    }

    return {
        cropName,
        quality: fields.get('quality'),
        seasons: fields.getAll('seasons'),
        growthDays: readOptionalNumber(fields.get('growth-days')),
        expense: readOptionalNumber(fields.get('expense')),
        revenue: readOptionalNumber(fields.get('revenue')),
        observations: fields.get('observations').trim(),
    };
};

const handleNewNoteSubmit = (event, refreshNoteList) => {
    event.preventDefault();

    if (state.editingNoteId !== null) {
        alert('чтобы добавить заметку, сначала сохрани или отмени текущие правки');
        return;
    }

    const noteFields = readValidatedNoteForm(newNoteForm);
    if (noteFields === null) {
        return;
    }

    const note = {
        id: crypto.randomUUID(),
        ...noteFields,
    };

    state.notes.push(note);
    saveNotes();
    refreshNoteList();
    newNoteForm.reset();
};

const handleNoteEditSubmit = (event, noteId, editForm, refreshNoteList) => {
    event.preventDefault();

    const note = state.notes.find((savedNote) => savedNote.id === noteId);

    if (!note) {
        return;
    }

    const noteFields = readValidatedNoteForm(editForm);
    if (noteFields === null) {
        return;
    }

    Object.assign(note, noteFields);

    state.editingNoteId = null;
    saveNotes();
    refreshNoteList();
};

const removeNoteById = (noteId, refreshNoteList) => {
    if (state.editingNoteId !== null) {
        alert('чтобы удалить заметку, сначала сохрани или отмени изменения');
        return;
    }
    state.notes = state.notes.filter((note) => note.id !== noteId);

    saveNotes();
    refreshNoteList();
};

const startEditingNote = (noteId, refreshNoteList) => {
    if (state.editingNoteId !== null) {
        alert('чтобы редактировать другую заметку, сначала сохрани или отмени изменения');
        return;
    }

    state.editingNoteId = noteId;
    refreshNoteList();
};

const cancelNoteEditing = (refreshNoteList) => {
    state.editingNoteId = null;
    refreshNoteList();
};

const loadCropCatalog = (refreshNoteList) => {
    fetch('https://cdn.jsdelivr.net/npm/stardew-valley-data/data/crops.json')
        .then((response) => {
            if (!response.ok) {
                throw new Error('ошибка при загрузке каталога');
            }
            return response.json();
        })
        .then((crops) => {
            state.cropCatalog = crops;
            renderCropOptions(crops);

            if (state.editingNoteId === null) {
                refreshNoteList();
            }
        })
        .catch((error) => {
            console.error('ошибка при загрузке каталога', error);

            showCropCatalogError();
        });
};

export const startApp = () => {
    const refreshNoteList = () => {
        const notesForDisplay = state.notes.map((note) => ({
            ...note,
            profit: calculateNoteProfit(note),
        }));

        renderNoteList(notesForDisplay, state.editingNoteId, {
            onDelete: (noteId) => removeNoteById(noteId, refreshNoteList),
            onEdit: (noteId) => startEditingNote(noteId, refreshNoteList),
            onSave: (event, noteId, form) => handleNoteEditSubmit(event, noteId, form, refreshNoteList),
            onCancel: () => cancelNoteEditing(refreshNoteList),
        }, state.cropCatalog);
    };

    addNoteFields(newNoteForm);
    newNoteForm.addEventListener('submit', (event) => handleNewNoteSubmit(event, refreshNoteList));
    loadNotes();
    refreshNoteList();
    loadCropCatalog(refreshNoteList);
};
