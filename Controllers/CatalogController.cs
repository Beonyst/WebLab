using Microsoft.AspNetCore.Mvc;
using WebLab.Models;

namespace WebLab.Controllers
{
    public class CatalogController : Controller
    {
        private readonly DbConfig db;

        public CatalogController(DbConfig db)
        {
            this.db = db;
        }

        // GET /catalog — каталог книг тянется из базы данных (SELECT * из books).
        // ?genre=Классика — фильтр по жанру из выпадающего списка.
        [HttpGet("/catalog")]
        public IActionResult Index(string? genre = null)
        {
            genre = (genre ?? string.Empty).Trim();

            ViewData["Books"] = string.IsNullOrEmpty(genre)
                ? BookRepository.GetBooks(db)
                : BookRepository.GetBooksByGenre(db, genre);
            ViewData["SelectedGenre"] = genre;
            return View("~/Views/Book/Catalog.cshtml");
        }
    }
}
