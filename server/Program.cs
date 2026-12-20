using Microsoft.EntityFrameworkCore;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<Db>(o => o.UseSqlite("Data Source=nibras.db"));
builder.Services.AddCors();
var app = builder.Build();
app.UseCors(p => p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<Db>();
    db.Database.EnsureCreated();
    db.Database.ExecuteSqlRaw("CREATE TABLE IF NOT EXISTS Customers (Id INTEGER PRIMARY KEY AUTOINCREMENT, Name TEXT NOT NULL, Phone TEXT NOT NULL, Debt INTEGER NOT NULL)");
    db.Database.ExecuteSqlRaw("CREATE TABLE IF NOT EXISTS Sales (Id INTEGER PRIMARY KEY AUTOINCREMENT, ProductName TEXT NOT NULL, CustomerName TEXT NOT NULL, Qty INTEGER NOT NULL, Total INTEGER NOT NULL, Paid INTEGER NOT NULL, Date TEXT NOT NULL)");
    if (!db.Products.Any())
    {
        db.Products.AddRange(new Product{Name="سكر",Price=500,Qty=20},new Product{Name="أرز",Price=1200,Qty=15},new Product{Name="زيت",Price=2000,Qty=8});
        db.SaveChanges();
    }
}
app.MapGet("/api/products", async (Db db) => await db.Products.ToListAsync());
app.MapPost("/api/products", async (Product p, Db db) => { p.Id=0; db.Products.Add(p); await db.SaveChangesAsync(); return Results.Created($"/api/products/{p.Id}", p); });
app.MapDelete("/api/products/{id}", async (int id, Db db) => { var p=await db.Products.FindAsync(id); if(p is null) return Results.NotFound(); db.Products.Remove(p); await db.SaveChangesAsync(); return Results.NoContent(); });
app.MapGet("/api/customers", async (Db db) => await db.Customers.ToListAsync());
app.MapPost("/api/customers", async (Customer c, Db db) => { c.Id=0; db.Customers.Add(c); await db.SaveChangesAsync(); return Results.Created($"/api/customers/{c.Id}", c); });
app.MapDelete("/api/customers/{id}", async (int id, Db db) => { var c=await db.Customers.FindAsync(id); if(c is null) return Results.NotFound(); db.Customers.Remove(c); await db.SaveChangesAsync(); return Results.NoContent(); });
app.MapGet("/api/sales", async (Db db) => await db.Sales.OrderByDescending(s => s.Id).ToListAsync());
app.MapPost("/api/sales", async (SaleRequest r, Db db) =>
{
    var p = await db.Products.FindAsync(r.ProductId);
    if (p is null || r.Qty <= 0 || p.Qty < r.Qty) return Results.BadRequest("الكمية غير متوفرة");
    var c = r.CustomerId > 0 ? await db.Customers.FindAsync(r.CustomerId) : null;
    p.Qty -= r.Qty;
    var total = p.Price * r.Qty;
    if (!r.Paid && c is not null) c.Debt += total;
    var s = new Sale { ProductName = p.Name, CustomerName = c?.Name ?? "نقدي", Qty = r.Qty, Total = total, Paid = r.Paid, Date = DateTime.Now.ToString("yyyy-MM-dd HH:mm") };
    db.Sales.Add(s);
    await db.SaveChangesAsync();
    return Results.Created($"/api/sales/{s.Id}", s);
});
app.MapPost("/api/customers/{id}/pay", async (int id, PayRequest r, Db db) => { var c = await db.Customers.FindAsync(id); if (c is null) return Results.NotFound(); c.Debt = Math.Max(0, c.Debt - r.Amount); await db.SaveChangesAsync(); return Results.Ok(c); });
app.MapPost("/api/products/{id}/restock", async (int id, PayRequest r, Db db) => { var p = await db.Products.FindAsync(id); if (p is null) return Results.NotFound(); p.Qty += r.Amount; await db.SaveChangesAsync(); return Results.Ok(p); });
app.MapPost("/api/products/{id}/price", async (int id, PayRequest r, Db db) => { var p = await db.Products.FindAsync(id); if (p is null) return Results.NotFound(); p.Price = r.Amount; await db.SaveChangesAsync(); return Results.Ok(p); });
app.UseStaticFiles();
app.MapFallbackToFile("index.html");
app.Run();
class Db : DbContext { public Db(DbContextOptions<Db> o):base(o){} public DbSet<Product> Products=>Set<Product>(); public DbSet<Customer> Customers=>Set<Customer>(); public DbSet<Sale> Sales=>Set<Sale>(); }
class Product { public int Id{get;set;} public string Name{get;set;}=""; public int Price{get;set;} public int Qty{get;set;} }
class Customer { public int Id{get;set;} public string Name{get;set;}=""; public string Phone{get;set;}=""; public int Debt{get;set;} }
class Sale { public int Id{get;set;} public string ProductName{get;set;}=""; public string CustomerName{get;set;}=""; public int Qty{get;set;} public int Total{get;set;} public bool Paid{get;set;} public string Date{get;set;}=""; }
record SaleRequest(int ProductId, int CustomerId, int Qty, bool Paid);

record PayRequest(int Amount);
