let currentLang = 'ar';
let selectedColor = '#ffffff';
let editModeId = null;
let currentFilter = 'all';

let notes = JSON.parse(localStorage.getItem('finalNotes')) || [];

const i18n = {
    ar: {
        add: "✨ إضافة ملاحظة",
        update: "💾 حفظ التعديلات",
        favHeading: "⭐ ملاحظاتي المفضلة",
        created: "تاريخ الإنشاء:",
        edited: "آخر تعديل:",
        pin: "📌 تثبيت",
        unpin: "📌 إلغاء التثبيت",
        words: "كلمة",
        allNotes: "📋 جميع الملاحظات"
    },
    en: {
        add: "✨ Add Note",
        update: "💾 Save Changes",
        favHeading: "⭐ Favorite Notes",
        created: "Created:",
        edited: "Edited:",
        pin: "📌 Pin",
        unpin: "📌 Unpin",
        words: "Words",
        allNotes: "📋 All Notes"
    }
};

function countWords(str){
    return str.trim() ? str.trim().split(/\s+/).length : 0;
}

document.getElementById('newContent').addEventListener('input', function(){
    let words = countWords(this.value);
    document.getElementById('wordCountLive').innerHTML = '📊 عدد الكلمات: ' + words;
    if(words > 0) document.getElementById('wordCountLive').style.color = '#ff6900';
});

function pickColor(el,color){
    document.querySelectorAll('.color-circle').forEach(c => c.classList.remove('active'));
    el.classList.add('active');
    selectedColor = color;
}

function handleNoteAction(){
    const title = document.getElementById('newTitle').value.trim();
    const content = document.getElementById('newContent').value.trim();
    const category = document.getElementById('newCategory').value;
    const now = new Date().toLocaleString('ar-EG');

    if(!title || !content){
        alert('الرجاء إدخال عنوان ومحتوى الملاحظة');
        return;
    }

    if(editModeId){
        const index = notes.findIndex(n => n.id === editModeId);
        notes[index] = {
            ...notes[index],
            title:title,
            content:content,
            category:category,
            color:selectedColor,
            updatedAt:now
        };
        editModeId = null;
        document.getElementById('addBtn').innerText = i18n[currentLang].add;
    }else{
        notes.unshift({
            id:Date.now(),
            title:title,
            content:content,
            category:category,
            color:selectedColor,
            favorite:false,
            pinned:false,
            createdAt:now,
            updatedAt:now
        });
    }

    clearInputs();
    sortAndSave();
}

function clearInputs(){
    document.getElementById('newTitle').value = '';
    document.getElementById('newContent').value = '';
    document.getElementById('wordCountLive').innerHTML = '📊 عدد الكلمات: 0';
}

function sortAndSave(){
    notes.sort((a,b) => b.pinned - a.pinned);
    localStorage.setItem('finalNotes', JSON.stringify(notes));
    renderNotes();
}

function filterByCategory(category){
    currentFilter = category;
    
    document.querySelectorAll('.stat-box').forEach(box => {
        box.classList.remove('active-filter');
    });
    
    if(category === 'all'){
        document.getElementById('filterAll').classList.add('active-filter');
    }else if(category === 'المهام'){
        document.getElementById('filterTasks').classList.add('active-filter');
    }else if(category === 'الدراسة'){
        document.getElementById('filterStudy').classList.add('active-filter');
    }else if(category === 'العمل'){
        document.getElementById('filterWork').classList.add('active-filter');
    }
    
    renderNotes();
}

function renderNotes(){
    const container = document.getElementById('notesContainer');
    const favContainer = document.getElementById('favoritesContainer');
    const favSection = document.getElementById('favoritesSection');
    
    container.innerHTML = '';
    favContainer.innerHTML = '';
    
    let hasFav = false;
    let stats = {'المهام':0, 'الدراسة':0, 'العمل':0, totalWords:0};
    
    let filteredNotes = notes;
    if(currentFilter !== 'all'){
        filteredNotes = notes.filter(note => note.category === currentFilter);
    }
    
    filteredNotes.forEach(note => {
        if(stats.hasOwnProperty(note.category)){
            stats[note.category]++;
        }
        stats.totalWords += countWords(note.content);
        
        const card = createNoteCard(note);
        container.appendChild(card);
        
        if(note.favorite){
            favContainer.appendChild(createNoteCard(note));
            hasFav = true;
        }
    });
    
    document.getElementById('allCount').innerText = notes.length;
    document.getElementById('taskCount').innerText = stats['المهام'];
    document.getElementById('studyCount').innerText = stats['الدراسة'];
    document.getElementById('workCount').innerText = stats['العمل'];
    document.getElementById('totalWordsCount').innerText = stats.totalWords;
    
    favSection.style.display = hasFav ? 'block' : 'none';
}

function createNoteCard(note){
    const div = document.createElement('div');
    div.className = 'note-card ' + (note.pinned ? 'pinned' : '');
    div.style.backgroundColor = note.color;
    
    if(document.body.classList.contains('dark') && note.color === '#ffffff'){
        div.style.backgroundColor = '#2d2d2d';
        div.style.color = '#fff';
    }else if(note.color === '#ffffff'){
        div.style.color = '#333';
    }
    
    const wordCount = countWords(note.content);
    
    div.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
        <h3 style="margin:0;font-size:1.2rem;font-weight:700;">${note.title}</h3>
        <span class="badge">${note.category}</span>
    </div>
    <p style="line-height:1.6;word-break:break-word;">${note.content}</p>
    <div class="word-badge">📝 ${wordCount} ${i18n[currentLang].words}</div>
    <div class="time-stamp">🕒 ${i18n[currentLang].created} ${note.createdAt}</div>
    <div class="time-stamp">✍️ ${i18n[currentLang].edited} ${note.updatedAt}</div>
    <div class="actions">
        <button onclick="togglePin(${note.id})" class="btn-outline">${note.pinned ? i18n[currentLang].unpin : i18n[currentLang].pin}</button>
        <button onclick="editNote(${note.id})" class="btn-outline">✏️ تعديل</button>
        <button onclick="toggleFavorite(${note.id})" class="btn-outline">${note.favorite ? '❤️ مفضلة' : '🤍 مفضلة'}</button>
        <button onclick="deleteNote(${note.id})" class="btn-outline" style="color:#ff4444;">🗑️ حذف</button>
        <button onclick="shareNote(${note.id})" class="btn-outline">📤 مشاركة</button>
    </div>
    `;
    return div;
}

function togglePin(id){
    const note = notes.find(n => n.id === id);
    if(note){
        note.pinned = !note.pinned;
        sortAndSave();
    }
}

function toggleFavorite(id){
    const note = notes.find(n => n.id === id);
    if(note){
        note.favorite = !note.favorite;
        sortAndSave();
    }
}

function editNote(id){
    const note = notes.find(n => n.id === id);
    if(note){
        document.getElementById('newTitle').value = note.title;
        document.getElementById('newContent').value = note.content;
        document.getElementById('newCategory').value = note.category;
        selectedColor = note.color;
        editModeId = id;
        document.getElementById('addBtn').innerText = i18n[currentLang].update;
        
        document.querySelectorAll('.color-circle').forEach(c => {
            c.classList.remove('active');
            if(c.style.backgroundColor === note.color){
                c.classList.add('active');
            }
        });
        
        window.scrollTo({top:0, behavior:'smooth'});
    }
}

function deleteNote(id){
    if(confirm('⚠️ هل أنت متأكد من حذف هذه الملاحظة؟')){
        notes = notes.filter(n => n.id !== id);
        sortAndSave();
    }
}

async function shareNote(id){
    const note = notes.find(n => n.id === id);
    if(navigator.share){
        try{
            await navigator.share({
                title: note.title,
                text: note.content
            });
        }catch(e){}
    }else{
        alert('📋 انسخ الملاحظة: ' + note.title + '\n' + note.content);
    }
}

function toggleTheme(){
    document.body.classList.toggle('dark');
    renderNotes();
}

function toggleLanguage(){
    currentLang = currentLang === 'ar' ? 'en' : 'ar';
    document.getElementById('mainHtml').dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.getElementById('langBtn').innerText = currentLang === 'ar' ? 'English' : 'العربية';
    document.getElementById('addBtn').innerText = editModeId ? i18n[currentLang].update : i18n[currentLang].add;
    renderNotes();
}

function searchNotes(){
    const q = document.getElementById('search').value.toLowerCase();
    const cards = document.querySelectorAll('#notesContainer .note-card');
    cards.forEach(card => {
        const text = card.innerText.toLowerCase();
        card.style.display = text.includes(q) ? 'flex' : 'none';
    });
}

renderNotes();