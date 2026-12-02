using Microsoft.AspNetCore.Mvc;
using WebLab.Models;

namespace WebLab.Controllers
{
    public class BookController : Controller
    {
        private readonly DbConfig db;

        public BookController(DbConfig db)
        {
            this.db = db;
        }

        // GET /book/{id} — страница книги.
        // Книга и отзывы читаются из БД (reviews по book_id).
        [HttpGet("/book")]
        [HttpGet("/book/{id:int}")]
        public IActionResult Index(int id = 1)
        {
            var book = BookRepository.GetBook(db, id);

            if (book == null)
            {
                return NotFound($"Книга с id={id} не найдена в базе данных.");
            }

            ViewData["Book"] = book;
            ViewData["Reviews"] = BookRepository.GetReviews(db, id);
            // Жанры уже сохранённые у книги — для мультивыбора в форме редактирования
            ViewData["SelectedGenres"] = book.Genre
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .ToList();

            return View("Book");
        }

        // POST /book/{id} — добавление отзыва: вставка в таблицу reviews
        [HttpPost("/book/{id:int}")]
        public IActionResult AddReview(int id, string name, string text, int? rating)
        {
            name = (name ?? string.Empty).Trim();
            text = (text ?? string.Empty).Trim();

            var book = BookRepository.GetBook(db, id);

            if (book != null &&
                !string.IsNullOrWhiteSpace(name) &&
                !string.IsNullOrWhiteSpace(text))
            {
                if (rating is < 1 or > 5)
                {
                    rating = null;
                }

                BookRepository.InsertReview(db, id, name, text, rating);
            }

            return Redirect($"/book/{id}");
        }

        // POST /book/{id}/edit — редактирование книги со страницы «Подробнее».
        // Обновляет title / author / genre (несколько жанров из выпадающего
        // списка, через запятую) / cover_url в таблице books.
        [HttpPost("/book/{id:int}/edit")]
        public IActionResult Edit(int id, string title, string author,
                                  string[] genres, string coverUrl)
        {
            var book = BookRepository.GetBook(db, id);

            if (book == null)
            {
                return NotFound($"Книга с id={id} не найдена в базе данных.");
            }

            title = (title ?? string.Empty).Trim();
            author = (author ?? string.Empty).Trim();

            if (string.IsNullOrWhiteSpace(title) || string.IsNullOrWhiteSpace(author))
            {
                return BadRequest("Название и автор книги обязательны.");
            }

            // Жанры: несколько значений из выпадающего списка сохраняем через запятую
            var genre = genres == null
                ? string.Empty
                : string.Join(", ", genres
                    .Where(g => !string.IsNullOrWhiteSpace(g))
                    .Select(g => g.Trim())
                    .Distinct());

            // Пустое поле обложки — оставляем прежний cover_url
            var finalCover = string.IsNullOrWhiteSpace(coverUrl)
                ? book.CoverUrl
                : coverUrl.Trim();

            BookRepository.UpdateBook(db, id, title, author, genre, finalCover);

            return Redirect($"/book/{id}");
        }
    }
}
