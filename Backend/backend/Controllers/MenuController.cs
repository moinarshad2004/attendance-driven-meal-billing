using Mess_MS.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Mess_MS.Controllers
{
    [Route("api/menu")]
    [ApiController]
    [Authorize]

    public class MenuController : ControllerBase
    {
        private readonly MessDbContext _context;
        public MenuController(MessDbContext context)
        {
            _context = context;
        }

        // GET /api/menu/get-menu
        [HttpGet("get-menu")]
        public async Task<IActionResult> GetMenu()
        {
            // Fetch all MenuDays with their items
            var menu = await _context.menu
                .Include(d => d.Items)
                .OrderBy(d => d.MenuId)
                .Select(d => new
                {
                    menuId = d.MenuId,
                    day = d.Day,
                    rate = d.Rate,
                    items = d.Items.Select(i => i.Item).ToList() // only return item names
                })
                .ToListAsync();

            return Ok(menu);
        }

        // PUT /api/menu/save-menu
        [HttpPut("save-menu")]
        [Authorize(Policy = "AdminOnly")]
        public async Task<IActionResult> SaveMenu(MenuDayDto dto)
        {
            // 1. Fetch the MenuDay with its items
            var menuDay = await _context.menu
                .Include(m => m.Items)
                .FirstOrDefaultAsync(m => m.MenuId == dto.Id);

            if (menuDay == null)
                return NotFound(new { message = "Menu day not found" });

            // 2. Update the rate
            menuDay.Rate = dto.Rate;

            // 3. Synchronize items (add, remove, update names)
            var existingItems = menuDay.Items.ToList();

            // Remove items that are no longer present
            var itemsToRemove = existingItems
                .Where(i => !dto.Items.Contains(i.Item))
                .ToList();

            _context.menuItems.RemoveRange(itemsToRemove);

            // Add new items that don’t exist
            var existingNames = existingItems.Select(i => i.Item).ToHashSet();
            var newItems = dto.Items
                .Where(name => !existingNames.Contains(name))
                .Select(name => new MenuItem { Item = name, MenuId = menuDay.MenuId })
                .ToList();

            await _context.menuItems.AddRangeAsync(newItems);

            // Optionally update names if you have some ID mapping (for now, assume names are unique identifiers)
            // EF will track new/deleted items, and unchanged items remain as-is

            // 4. Save changes
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
            {
                return StatusCode(500, new { message = "Failed to update menu" });
            }

            return Ok(new { message = "Menu updated successfully" });
        }
    }

    public class MenuDayDto
{
    public int Id { get; set; }
    public decimal Rate { get; set; }
    public List<string> Items { get; set; }
}

}
