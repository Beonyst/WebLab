// Живой поиск по каталогу: по названию книги и по автору.
// Фильтрация карточек (.book-card) выполняется на клиенте через JavaScript,
// без перезагрузки страницы и без обращения к серверу.
(function () {
    'use strict';

    var titleInput = document.getElementById('search-title');
    var authorInput = document.getElementById('search-author');
    var grid = document.getElementById('books-grid');

    // Скрипт подключён и на других страницах — работаем только если есть каталог
    if (!grid || !titleInput || !authorInput) {
        return;
    }

    var cards = Array.prototype.slice.call(grid.querySelectorAll('.book-card'));
    var info = document.getElementById('search-info');
    var emptyMessage = null;

    function normalize(value) {
        // Приводим к нижнему регистру и схлопываем пробелы,
        // чтобы поиск не зависел от регистра и лишних пробелов
        return (value || '').trim().toLowerCase().replace(/\s+/g, ' ');
    }

    function ensureEmptyMessage() {
        if (!emptyMessage) {
            emptyMessage = document.createElement('p');
            emptyMessage.className = 'page-subtitle search-empty';
            emptyMessage.style.gridColumn = '1 / -1';
            emptyMessage.innerHTML =
                'По заданным условиям ни одна книга не найдена. ' +
                '<a href="#" id="search-reset">Сбросить поиск →</a>';
            emptyMessage.querySelector('#search-reset').addEventListener('click', function (e) {
                e.preventDefault();
                titleInput.value = '';
                authorInput.value = '';
                applyFilter();
                titleInput.focus();
            });
        }
        return emptyMessage;
    }

    function applyFilter() {
        var queryTitle = normalize(titleInput.value);
        var queryAuthor = normalize(authorInput.value);
        var visibleCount = 0;

        cards.forEach(function (card) {
            var title = normalize(card.getAttribute('data-title'));
            var author = normalize(card.getAttribute('data-author'));

            // Пустой запрос совпадает с любой книгой; иначе — подстрока
            var matches =
                (queryTitle === '' || title.indexOf(queryTitle) !== -1) &&
                (queryAuthor === '' || author.indexOf(queryAuthor) !== -1);

            card.style.display = matches ? '' : 'none';
            if (matches) {
                visibleCount++;
            }
        });

        // Сообщение «ничего не найдено» показываем только при пустом результате
        if (visibleCount === 0 && cards.length > 0) {
            grid.appendChild(ensureEmptyMessage());
        } else if (emptyMessage && emptyMessage.parentNode === grid) {
            grid.removeChild(emptyMessage);
        }

        if (info) {
            if (queryTitle === '' && queryAuthor === '') {
                info.textContent = 'Показано все книги: ' + visibleCount + ' из ' + cards.length + '.';
            } else {
                info.textContent = 'Найдено книг: ' + visibleCount + ' из ' + cards.length + '.';
            }
        }
    }

    // Небольшая задержка (debounce), чтобы не перерисовывать на каждый символ
    var debounceTimer = null;
    function onInput() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(applyFilter, 150);
    }

    titleInput.addEventListener('input', onInput);
    authorInput.addEventListener('input', onInput);

    // Esc в поле поиска очищает его
    [titleInput, authorInput].forEach(function (input) {
        input.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                input.value = '';
                applyFilter();
            }
        });
    });

    applyFilter();
})();
