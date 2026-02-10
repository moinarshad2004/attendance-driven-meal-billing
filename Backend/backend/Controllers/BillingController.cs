using Mess_MS.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Mess_MS.Controllers
{
    [Route("api/bills")]
    [ApiController]
    [Authorize(Policy = "AdminOnly")]
    public class BillingController : ControllerBase
    {
        private readonly MessDbContext _context;
        public BillingController(MessDbContext context)
        {
            _context = context;
        }

        // POST /bills/get-bills
        [HttpPost("get-bills")]
        public async Task<IActionResult> GetBills([FromBody] BillsRequest request)
        {
            var bills = await _context.bills
                .Where(b => b.Month == request.Month)
                .ToListAsync();

            return Ok(bills);
        }

        // GET /bills/get-config
        [HttpGet("get-config")]
        public async Task<IActionResult> GetBillConfig()
        {
            var config = await _context.configurations.FirstOrDefaultAsync();

            if (config == null)
            {
                config = new Configuration
                {
                    MonthlyWaterBill = 0,
                    WaterBillPerPerson = 0
                };

                _context.configurations.Add(config);
                await _context.SaveChangesAsync();
            }

            return Ok(config);
        }

        // PUT /bills/save-config
        [HttpPut("save-config")]
        public async Task<IActionResult> SaveBillConfig([FromBody] BillConfig data)
        {
            var config = await _context.configurations.FirstOrDefaultAsync();

            if (config == null)
            {
                Configuration BillsConfig = new Configuration
                {
                    MonthlyWaterBill = data.MonthlyWaterBill,
                    WaterBillPerPerson = data.WaterBillPerPerson,
                    UpdatedAt = DateTime.UtcNow,
                };
                _context.configurations.Add(BillsConfig);
            }
            else
            {
                config.MonthlyWaterBill = data.MonthlyWaterBill;
                config.WaterBillPerPerson = data.WaterBillPerPerson;
                config.UpdatedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
            return Ok();
        }

        private (int year, int month) ParseMonth(string monthString)
        {
            // Expecting format "yyyy-MM"
            if (string.IsNullOrEmpty(monthString))
                throw new ArgumentException("Month string cannot be null or empty");

            var parts = monthString.Split('-');
            if (parts.Length != 2)
                throw new FormatException("Month string must be in 'yyyy-MM' format");

            if (!int.TryParse(parts[0], out int year))
                throw new FormatException("Year part is not a valid number");

            if (!int.TryParse(parts[1], out int month))
                throw new FormatException("Month part is not a valid number");

            if (month < 1 || month > 12)
                throw new ArgumentOutOfRangeException("Month must be between 1 and 12");

            return (year, month);
        }


        // PUT /bills/save-bills
        [HttpPut("save-bills")]
        public async Task<IActionResult> GenerateMonthlyBills(
            [FromBody] BillsRequest request)
        {
            
            var billConfig = await _context.configurations.FirstAsync();
            var teachers = await _context.teachers.ToListAsync();
            var menuRates = await _context.menu
    .ToDictionaryAsync(
        m => m.MenuId,
        m => m.Rate
    );

            (int year, int month) = ParseMonth(request.Month);
            var monthStart = new DateTime(year, month, 1);
            var monthEnd = monthStart.AddMonths(1).AddDays(-1);

            foreach (var teacher in teachers)
            {
                // Attendance-based food days
                var attendances = await _context.attendances
    .Where(a =>
        a.TeacherID == teacher.TeacherID &&
        a.Present &&
        a.Date >= monthStart &&
        a.Date <= monthEnd)
    .Select(a => a.Date)
    .ToListAsync();

                decimal foodAmount = 0;
                int foodDays = 0;

                foreach (var date in attendances)
                {
                    var dow = (int)date.DayOfWeek;
                    if (dow == 0) dow = 7;

                    if (menuRates.TryGetValue(dow, out var rate))
                    {
                        foodAmount += rate;
                        foodDays++;
                    }
                }

                var waterAmount = billConfig.WaterBillPerPerson;

               string previousMonth = new DateTime(year, month, 1).AddMonths(-1).ToString("yyyy-MM");

                var previousBill = await _context.bills
                    .FirstOrDefaultAsync(b =>
                        b.TeacherID == teacher.TeacherID &&
                        b.Month == previousMonth);

                decimal previousDue = previousBill != null ? previousBill.TotalAmount - previousBill.PaidAmount  : 0;

                // Find current month bill (do NOT delete history)
                var currentBill = await _context.bills.FirstOrDefaultAsync(b =>
                    b.TeacherID == teacher.TeacherID &&
                    b.Month == request.Month);

                if (currentBill == null)
                {
                    currentBill = new Bill
                    {
                        TeacherID = teacher.TeacherID,
                        Month = request.Month,
                        PaidAmount = 0,
                        isPaid = false
                    };

                    _context.bills.Add(currentBill);
                }

                currentBill.FoodDays = foodDays;
                currentBill.FoodAmount = foodAmount;
                currentBill.WaterAmount = waterAmount.GetValueOrDefault();
                currentBill.PreviousDue = previousDue;

                currentBill.TotalAmount =
                    foodAmount + waterAmount.GetValueOrDefault() + previousDue;
                currentBill.CreatedAt = DateTime.UtcNow;
                currentBill.isPaid = currentBill.PaidAmount >= currentBill.TotalAmount;
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Monthly bills generated (history preserved)" });
        }

        // POST /bills/stats
        [HttpPost("stats")]
        public async Task<IActionResult> GetBillStats([FromBody] BillStatsRequest request)
        {
            if (string.IsNullOrEmpty(request.Month))
                return BadRequest("Month is required");

            var month = request.Month;

            var billsQuery = _context.bills.AsQueryable();


            var totalRevenue = await billsQuery
    .SumAsync(b => (decimal?)b.PaidAmount) ?? 0;

            var pendingAmount = await billsQuery
                .Where(b => !b.isPaid)
                .SumAsync(b => (decimal?)(b.TotalAmount - b.PaidAmount)) ?? 0;

            var currentMonthAmount = await billsQuery
                .Where(b => b.Month == month)
                .SumAsync(b => (decimal?)b.TotalAmount) ?? 0;


            return Ok(new
            {
                totalRevenue,
                pendingAmount,
                currentMonthAmount,
            });
        }


        // GET /bills/recent?limit=5
        [HttpGet("recent")]
        public async Task<IActionResult> GetRecentPayments([FromQuery] int limit = 5)
        {
            var payments = await _context.payments
    .Include(p => p.Bill)          // link to the Bill
    .ThenInclude(b => b.Teacher)   // link to teacher if you have Users DbSet
    .OrderByDescending(p => p.PaidAt)
    .Take(limit)
    .Select(p => new
    {
        p.PaymentId,
        TeacherId = p.Bill.TeacherID,
        TeacherName = p.Bill.Teacher.FullName, 
        p.Amount,
        p.PaidAt,
        p.PaymentToken,
        p.CardNumber,
        p.Status,
        BillId = p.BillId
    })
    .ToListAsync();


            return Ok(payments);
        }


    }

    public class BillsRequest
    {
        public string Month { get; set; } = null!;
    }


    public class BillConfig
    {
        public decimal MonthlyWaterBill { get; set; }
        public decimal WaterBillPerPerson { get; set; }
    }

    public class BillStatsRequest
    {
        public string Month { get; set; } = default!;
    }

}
