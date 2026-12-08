/* 
   Сортировка книг по жанру на JavaScript (без перезагрузки страницы)
   Используется на главной странице и в каталоге.
   Читает карточки из .books-grid, берёт жанр из .book-genre
   и переставляет карточки в DOM в выбранном порядке.
*/
(function () {
    'use strict';

    var SELECTOR_GRID = '.books-grid';
    var SELECTOR_CARD = '.book-card';
    var SELECTOR_GENRE = '.book-genre';

    function getGenre(card) {
        var el = card.querySelector(SELECTOR_GENRE);
        return el ? el.textContent.trim() : '';
    }

    // Собрать уникальные жанры со страницы (учитываем жанры через запятую)
    function collectGenres(cards) {
        var set = {};
        cards.forEach(function (card) {
            getGenre(card).split(',').forEach(function (g) {
                g = g.trim();
                if (g) set[g] = true;
            });
        });
        return Object.keys(set).sort(function (a, b) {
            return a.localeCompare(b, 'ru');
        });
    }

    function sortCards(container, cards, mode, genre) {
        var sorted = cards.slice();

        if (mode === 'default') {
            // исходный порядок — восстанавливаем по записанному заранее индексу
            sorted.sort(function (a, b) {
                return (+a.dataset.originalIndex) - (+b.dataset.originalIndex);
            });
        } else if (mode === 'genre-asc' || mode === 'genre-desc') {
            sorted.sort(function (a, b) {
                var cmp = getGenre(a).localeCompare(getGenre(b), 'ru');
                return mode === 'genre-asc' ? cmp : -cmp;
            });
        } else if (mode === 'genre-only') {
            // выбранный жанр — наверх, остальные по алфавиту жанра
            sorted.sort(function (a, b) {
                var ga = getGenre(a), gb = getGenre(b);
                var ha = ga.split(',').map(function (x) { return x.trim(); }).indexOf(genre) !== -1;
                var hb = gb.split(',').map(function (x) { return x.trim(); }).indexOf(genre) !== -1;
                if (ha && !hb) return -1;
                if (!ha && hb) return 1;
                return ga.localeCompare(gb, 'ru');
            });
        }

        sorted.forEach(function (card) {
            container.appendChild(card);
        });
    }

    function buildControls(grid) {
        var cards = Array.prototype.slice.call(grid.querySelectorAll(SELECTOR_CARD));
        if (cards.length < 2) return; // сортировать нечего

        // Запомнить исходный порядок карточек
        cards.forEach(function (card, i) {
            if (card.dataset.originalIndex === undefined) {
                card.dataset.originalIndex = i;
            }
        });

        var heading = grid.parentNode.querySelector('.section-title');

        var wrap = document.createElement('div');
        wrap.className = 'genre-sort';

        var label = document.createElement('label');
        label.className = 'genre-sort-label';
        label.htmlFor = 'genre-sort-' + (heading ? heading.textContent.trim().replace(/\s+/g, '-').toLowerCase() : 'grid');
        label.textContent = 'Сортировка по жанру:';

        var select = document.createElement('select');
        select.id = label.htmlFor;
        select.className = 'genre-sort-select';

        function addOption(value, text) {
            var opt = document.createElement('option');
            opt.value = value;
            opt.textContent = text;
            select.appendChild(opt);
        }

        addOption('default', 'Без сортировки');
        addOption('genre-asc', 'Жанр: А → Я');
        addOption('genre-desc', 'Жанр: Я → А');

        var genres = collectGenres(cards);
        if (genres.length > 1) {
            var group = document.createElement('optgroup');
            group.label = 'Сначала выбранный жанр';
            genres.forEach(function (g) {
                var opt = document.createElement('option');
                opt.value = 'genre-only::' + g;
                opt.textContent = g;
                group.appendChild(opt);
            });
            select.appendChild(group);
        }

        select.addEventListener('change', function () {
            var v = select.value;
            if (v.indexOf('genre-only::') === 0) {
                sortCards(grid, cards, 'genre-only', v.slice('genre-only::'.length));
            } else {
                sortCards(grid, cards, v, null);
            }
        });

        wrap.appendChild(label);
        wrap.appendChild(select);

        if (heading && heading.parentNode === grid.parentNode) {
            heading.insertAdjacentElement('afterend', wrap);
        } else {
            grid.parentNode.insertBefore(wrap, grid);
        }
    }

    function init() {
        document.querySelectorAll(SELECTOR_GRID).forEach(buildControls);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
