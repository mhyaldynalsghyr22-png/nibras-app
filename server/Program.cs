var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();
app.UseCors();

var products = new List<Product>
{
    new(1, "سكر", 500, 20),
    new(2, "أرز", 1200, 15),
    new(3, "زيت", 2000, 8),
};

app.MapGet("/api/products", () => products);

app.MapPost("/api/products", (Product p) =>
{
    var product = p with { Id = products.Count == 0 ? 1 : products.Max(x => x.Id) + 1 };
    products.Add(product);
    return Results.Created($"/api/products/{product.Id}", product);
});

app.MapDelete("/api/products/{id}", (int id) =>
{
    var product = products.FirstOrDefault(x => x.Id == id);
    if (product is null) return Results.NotFound();
    products.Remove(product);
    return Results.NoContent();
});

app.Run();

record Product(int Id, string Name, int Price, int Qty);
