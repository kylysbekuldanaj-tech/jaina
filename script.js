// 1. Инициализация: LocalStorage-тан деректерді оқу, егер таза болса - бос апталық құру
let scheduleData = JSON.parse(localStorage.getItem('mySchedule')) || {
    monday: [],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: []
};

let currentDay = 'monday'; // Бастапқы ашылып тұратын күн

// DOM элементтері
const form = document.getElementById('schedule-form');
const container = document.getElementById('schedule-container');
const dayButtons = document.querySelectorAll('.day-btn');

// 2. Деректерді браузер жадына (LocalStorage) сақтау функциясы
function saveToLocalStorage() {
    localStorage.setItem('mySchedule', JSON.stringify(scheduleData));
}

// 3. Кестені таңдалған күн бойынша экранға шығару
function renderSchedule(day) {
    container.innerHTML = ''; // Контейнерді алдымен тазалаймыз
    
    const lessons = scheduleData[day] || [];

    // Егер бұл күнде сабақ мүлдем болмаса
    if (lessons.length === 0) {
        container.innerHTML = `<p class="no-lessons">Бұл күнге сабақ жоспарланбаған 😴</p>`;
        return;
    }

    // Сабақтарды уақыты бойынша сұрыптау (хронология сақталуы үшін)
    lessons.sort((a, b) => a.time.localeCompare(b.time));

    // Карточкаларды цикл арқылы HTML-ге қосу
    lessons.forEach(lesson => {
        const card = document.createElement('div');
        card.className = 'lesson-card';
        card.innerHTML = `
            <div class="lesson-main">
                <div class="lesson-time">${lesson.time}</div>
                <div class="lesson-info">
                    <h4>${lesson.subject}</h4>
                    <p>📍 Кабинет: ${lesson.room} | 👨‍🏫 Оқытушы: ${lesson.teacher}</p>
                </div>
            </div>
            <button class="delete-btn" onclick="deleteLesson('${day}', '${lesson.id}')">Өшіру</button>
        `;
        container.appendChild(card);
    });
}

// 4. Сабақты тізімнен өшіру функциясы
window.deleteLesson = function(day, id) {
    if (confirm('Бұл сабақты кестеден өшіргіңіз келеді ме?')) {
        // Сәйкес id-сі бар сабақты массивтен алып тастаймыз
        scheduleData[day] = scheduleData[day].filter(lesson => lesson.id !== id);
        
        saveToLocalStorage(); // Жаңа өзгерісті сақтаймыз
        renderSchedule(currentDay); // Экранды жаңартамыз
    }
}

// 5. Форма толтырылып, "Қосу" басылған кездегі оқиға
form.addEventListener('submit', (e) => {
    e.preventDefault(); // Беттің қайта жүктелуін блоктаймыз

    const day = document.getElementById('lesson-day').value;
    
    // Жаңа сабақтың объект құрылымы
    const newLesson = {
        id: Date.now().toString(), // Бірегей ID (миллисекунд штампы)
        time: document.getElementById('lesson-time').value,
        room: document.getElementById('lesson-room').value,
        subject: document.getElementById('lesson-subject').value,
        teacher: document.getElementById('lesson-teacher').value
    };

    // Жаңа сабақты тиісті күннің массивіне қосамыз
    if (!scheduleData[day]) scheduleData[day] = [];
    scheduleData[day].push(newLesson);

    // Өзгерісті сақтаймыз және форма ішін тазалаймыз
    saveToLocalStorage();
    form.reset();
    
    // Пайдаланушы қай күнге сабақ қосса, автоматты түрде сол күннің кестесіне ауысу
    currentDay = day;
    updateActiveButton(day);
    renderSchedule(currentDay);
});

// 6. Күндерді ауыстыру батырмаларының басылуын бақылау
dayButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        dayButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        currentDay = e.target.getAttribute('data-day');
        renderSchedule(currentDay);
    });
});

// Күндер ауысқанда батырманың стилін (көк түсін) автоматты түрде ауыстыратын көмекші функция
function updateActiveButton(day) {
    dayButtons.forEach(btn => {
        if (btn.getAttribute('data-day') === day) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// Сайт бірінші рет жүктелгенде дүйсенбінің кестесін көрсету
renderSchedule(currentDay);