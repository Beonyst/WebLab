using Microsoft.AspNetCore.Mvc;
using WebLab.Models;

namespace WebLab.Controllers
{
    public class HomeController : Controller
    {
        private readonly DbConfig db;

        public HomeController(DbConfig db)
        {
            this.db = db;
        }

        // GET / — главная страница (ранее статический wwwroot/index.html).
        // Теперь это Razor-представление: счётчики и «Последние добавленные
        // книги» тянутся из базы данных books_db.
        [HttpGet("/")]
        [HttpGet("/index")]
        public IActionResult Index()
        {
            var books = BookRepository.GetBooks(db);

            ViewData["Books"] = books;
            ViewData["ReviewCount"] = BookRepository.GetReviewCount(db);

            return View("~/Views/Home/Index.cshtml");
        }
    }
}