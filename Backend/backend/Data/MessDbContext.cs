using Mess_MS.Models;
using Microsoft.EntityFrameworkCore;

public class MessDbContext : DbContext
{
    public MessDbContext(DbContextOptions<MessDbContext> options): base(options)
    {
    }

    public DbSet<User> users { get; set; }
    public DbSet<Teacher> teachers { get; set; }
    public DbSet<Attendance> attendances { get; set; }
    public DbSet<Menu> menu {  get; set; }
    public DbSet<MenuItem> menuItems { get; set; }
    public DbSet<Bill> bills { get; set; }
    public DbSet<Configuration> configurations { get; set; }
    public DbSet<Payment> payments { get; set; } 
}
