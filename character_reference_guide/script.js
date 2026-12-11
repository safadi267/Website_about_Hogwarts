let allCharacters = [];
let favoriteCharacters = JSON.parse(localStorage.getItem('hp-favorites')) || [];

const charactersGrid = document.getElementById('characters-grid');
const searchInput = document.getElementById('search-input');
const showFavoritesCheckbox = document.getElementById('show-favorites');

async function initApp() {
    try {
        const response = await fetch('https://hp-api.onrender.com/api/characters');
        if (!response.ok) throw new Error('Ошибка сети');

        let data = await response.json();
        allCharacters = data.filter(char => char.image !== "");

        renderCharacters();
    } catch (error) {
        console.error('Ошибка при загрузке:', error);
        charactersGrid.innerHTML = '<p class="no-results">Не удалось загрузить персонажей.</p>';
    }
}

function renderCharacters() {
    charactersGrid.innerHTML = '';

    const searchTerm = searchInput.value.toLowerCase().trim();
    const showOnlyFavorites = showFavoritesCheckbox.checked;

    const filteredCharacters = allCharacters.filter(character => {
        const matchesSearch = character.name.toLowerCase().includes(searchTerm);
        const isFavorite = favoriteCharacters.includes(character.id);
        return showOnlyFavorites ? (matchesSearch && isFavorite) : matchesSearch;
    });

    if (filteredCharacters.length === 0) {
        charactersGrid.innerHTML = '<p style="text-align:center;color:white;font-size:24px;">Ничего не найдено...</p>';
        return;
    }

    filteredCharacters.forEach(character => {
        const card = createCharacterCard(character);
        charactersGrid.appendChild(card);
    });
}

function createCharacterCard(character) {
    const card = document.createElement('div');
    card.className = 'char-card';

    const favBtn = document.createElement('button');
    favBtn.className = 'fav-btn';
    const isFav = favoriteCharacters.includes(character.id);
    favBtn.textContent = isFav ? '❤️' : '🤍';
    if (isFav) favBtn.classList.add('active');
    favBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Останавливаем переворот карточки при клике на сердечко
        toggleFavorite(character.id, favBtn);
    });

    const inner = document.createElement('div');
    inner.className = 'char-inner';

    const front = document.createElement('div');
    front.className = 'char-front';
    const img = document.createElement('img');
    img.src = character.image;
    img.alt = character.name;
    const name = document.createElement('h3');
    name.textContent = character.name;
    const house = document.createElement('p');
    house.textContent = character.house ? character.house : 'Факультет неизвестен';
    front.appendChild(img);
    front.appendChild(name);
    front.appendChild(house);

    const back = document.createElement('div');
    back.className = 'char-back';

    const backTitle = document.createElement('h2');
    backTitle.textContent = "Подробнее:";

    const dob = document.createElement('p');
    dob.innerHTML = `<b>Дата рождения:</b> ${character.dateOfBirth || 'Неизвестно'}`;

    const ancestry = document.createElement('p');
    ancestry.innerHTML = `<b>Происхождение:</b> ${character.ancestry || 'Неизвестно'}`;

    const patronus = document.createElement('p');
    patronus.innerHTML = `<b>Патронус:</b> ${character.patronus || 'Неизвестно'}`;

    const wand = document.createElement('p');
    if (character.wand && character.wand.wood) {
        wand.innerHTML = `<b>Палочка:</b> ${character.wand.wood}, ${character.wand.core}, ${character.wand.length} дюймов`;
    } else {
        wand.innerHTML = `<b>Палочка:</b> Неизвестно`;
    }

    back.appendChild(backTitle);
    back.appendChild(dob);
    back.appendChild(ancestry);
    back.appendChild(patronus);
    back.appendChild(wand);

    inner.appendChild(front);
    inner.appendChild(back);
    card.appendChild(favBtn);
    card.appendChild(inner);

    card.addEventListener('click', () => {
        inner.classList.toggle('flipped');
    });

    return card;
}

function toggleFavorite(id, btnElement) {
    const index = favoriteCharacters.indexOf(id);

    if (index === -1) {
        favoriteCharacters.push(id);
        btnElement.textContent = '❤️';
        btnElement.classList.add('active');
    } else {
        favoriteCharacters.splice(index, 1);
        btnElement.textContent = '🤍';
        btnElement.classList.remove('active');
    }

    localStorage.setItem('hp-favorites', JSON.stringify(favoriteCharacters));

    if (showFavoritesCheckbox.checked) {
        renderCharacters();
    }
}

searchInput.addEventListener('input', renderCharacters);
showFavoritesCheckbox.addEventListener('change', renderCharacters);
initApp();