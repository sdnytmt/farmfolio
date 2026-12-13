const noteFieldsTemplate = document.getElementById('note-fields-template');
const qualityOptions = noteFieldsTemplate.content.querySelectorAll('select[name="quality"] option');
const seasonInputs = noteFieldsTemplate.content.querySelectorAll('input[name="seasons"]');

const qualityLabels = Object.fromEntries(
    Array.from(qualityOptions, (option) => [option.value, option.textContent.trim()]),
);
const seasonLabels = Object.fromEntries(
    Array.from(seasonInputs, (input) => [input.value, input.closest('label').textContent.trim()]),
);

const createNoteItem = (note, onDelete, onEdit, cropCatalog) => {
    const noteItem = document.createElement('div');
    noteItem.classList.add('note-item');

    const appendDetail = (label, value, className) => {
        if (value == null || value === '') {
            return;
        }

        const detail = document.createElement('p');
        detail.className = className;
        detail.textContent = label ? `${label}: ${value}` : value;
        noteItem.append(detail);
    };

    const heading = document.createElement('div');
    heading.classList.add('note-heading');

    const cropNameHeading = document.createElement('h3');
    cropNameHeading.textContent = note.cropName;

    const crop = cropCatalog.find(
        (item) => item.name.toLowerCase() === note.cropName.toLowerCase(),
    );

    if (crop?.image) {
        const cropImage = document.createElement('img');
        cropImage.alt = '';
        cropImage.width = 24;
        cropImage.height = 24;
        cropImage.addEventListener('error', () => cropImage.remove());
        cropImage.src = `https://cdn.jsdelivr.net/npm/stardew-valley-data/${crop.image}`;
        cropNameHeading.prepend(cropImage, ' ');
    }

    heading.append(cropNameHeading);

    const seasons = document.createElement('div');
    seasons.classList.add('note-seasons');

    for (const season of note.seasons) {
        const label = seasonLabels[season];
        if (!label) {
            continue;
        }

        const badge = document.createElement('span');
        badge.classList.add('note-season');
        badge.dataset.season = season;
        badge.textContent = label;
        seasons.append(badge);
    }

    if (seasons.firstElementChild) {
        noteItem.dataset.season = seasons.firstElementChild.dataset.season;
        heading.append(seasons);
    }

    noteItem.append(heading);

    const formatGold = (value) => value == null ? null : `${value} зол.`;
    const hasProfit = note.profit > 0;
    const profitText = hasProfit ? `+${formatGold(note.profit)}` : formatGold(note.profit);
    const profitClass = hasProfit ? 'note-money note-profit' : 'note-money';

    appendDetail('качество', qualityLabels[note.quality], 'note-meta');
    appendDetail('дней роста', note.growthDays, 'note-meta');
    appendDetail('цена семян', formatGold(note.expense), 'note-money');
    appendDetail('выручка', formatGold(note.revenue), 'note-money');
    appendDetail('прибыль', profitText, profitClass);
    appendDetail('', note.observations, 'note-observation');

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.textContent = 'удалить';

    deleteButton.addEventListener('click', () => {
        onDelete(note.id);
    });

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.textContent = 'редактировать';

    editButton.addEventListener('click', () => {
        onEdit(note.id);
    });

    const actions = document.createElement('div');
    actions.classList.add('note-actions');
    actions.append(deleteButton, editButton);
    noteItem.append(actions);

    return noteItem;
};

export const addNoteFields = (form, note = null) => {
    form.prepend(noteFieldsTemplate.content.cloneNode(true));

    if (note === null) {
        return;
    }

    const fields = form.elements;
    fields.namedItem('crop-name').value = note.cropName;
    fields.namedItem('quality').value = note.quality || 'normal';
    fields.namedItem('growth-days').value = note.growthDays ?? '';
    fields.namedItem('expense').value = note.expense ?? '';
    fields.namedItem('revenue').value = note.revenue ?? '';
    fields.namedItem('observations').value = note.observations ?? '';

    for (const checkbox of form.querySelectorAll('input[name="seasons"]')) {
        checkbox.checked = note.seasons.includes(checkbox.value);
    }
};

const createNoteEditForm = (note, onSave, onCancel) => {
    const editForm = document.createElement('form');
    editForm.classList.add('note-edit-form');
    editForm.dataset.noteId = note.id;
    addNoteFields(editForm, note);

    const editSaveButton = document.createElement('button');
    editSaveButton.type = 'submit';
    editSaveButton.textContent = 'сохранить';

    const editCancelButton = document.createElement('button');
    editCancelButton.type = 'button';
    editCancelButton.textContent = 'отмена';

    const actions = document.createElement('div');
    actions.classList.add('note-actions');
    actions.append(editSaveButton, editCancelButton);
    editForm.append(actions);

    editForm.addEventListener('submit', (event) => {
        onSave(event, note.id, editForm);
    });

    editCancelButton.addEventListener('click', () => {
        onCancel();
    });

    return editForm;
};

export const renderCropOptions = (crops) => {
    const cropOptions = document.getElementById('crop-options');

    cropOptions.replaceChildren();

    for (const crop of crops) {
        const option = document.createElement('option');
        option.value = crop.name;
        cropOptions.append(option);
    }
};

export const showCropCatalogError = () => {
    const message = document.getElementById('crop-catalog-message');
    message.textContent = 'ошибка при загрузке каталога. название можно написать вручную';
};

export const renderNoteList = (notes, editingNoteId, handlers, cropCatalog) => {
    const noteListContainer = document.getElementById('notes-container');

    noteListContainer.replaceChildren();

    if (notes.length === 0) {
        const noNotesMessage = document.createElement('p');
        noNotesMessage.textContent = 'пока нет заметок';
        noteListContainer.append(noNotesMessage);
        return;
    }

    for (const note of notes) {
        if (note.id === editingNoteId) {
            const editForm = createNoteEditForm(
                note,
                handlers.onSave,
                handlers.onCancel,
            );
            noteListContainer.append(editForm);
        } else {
            const noteItem = createNoteItem(
                note,
                handlers.onDelete,
                handlers.onEdit,
                cropCatalog,
            );
            noteListContainer.append(noteItem);
        }
    }
};
