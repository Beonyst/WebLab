namespace WebLab
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            builder.Services.AddControllersWithViews();

            // Подключение к MySQL/MariaDB (база данных books_db)
            builder.Services.AddSingleton(new WebLab.Models.DbConfig(
                builder.Configuration.GetConnectionString("BooksDb")
                ?? "Server=127.0.0.1;Port=3306;Database=books_db;Uid=root;Pwd=root;Connection Timeout=5;Pooling=true"));

            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();

            var app = builder.Build();

            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
                // В dev-режиме без настроенного HTTPS редирект мешает локальному запуску
                app.UseDeveloperExceptionPage();
            }
            else
            {
                app.UseHttpsRedirection();
            }

            app.UseDefaultFiles();
            app.UseStaticFiles();

            app.UseRouting();

            app.UseAuthorization();

            app.MapControllers();

            app.MapControllerRoute(
                name: "default",
                pattern: "{controller=Home}/{action=Index}/{id?}");

            app.Run();
        }
    }
}