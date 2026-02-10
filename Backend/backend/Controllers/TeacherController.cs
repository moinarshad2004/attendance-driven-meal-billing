using Mess_MS.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.AspNetCore.Identity;

namespace Mess_MS.Controllers
{
    [Route("api/teacher")]
    [ApiController]
    [Authorize(Policy = "TeacherOnly")]
    public class TeacherController : ControllerBase
    {
        private readonly MessDbContext _context;
        private readonly IPasswordHasher<User> _passwordHasher;

        public TeacherController(MessDbContext context, IPasswordHasher<User> passwordHasher)
        {
            _context = context;
            _passwordHasher = passwordHasher;
        }

        // POST /teacher/get-attendance
        [HttpPost("get-attendance")]
        public async Task<IActionResult> GetAttendanceStats([FromBody] MonthRequest request)
        {
            // Get user ID from token
            var userId = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
            if (string.IsNullOrEmpty(userId) || !int.TryParse(userId, out int userID))
                return Unauthorized();

            var teacher = await _context.teachers
                .FirstOrDefaultAsync(t => t.UserID == userID);

            if (teacher == null)
                return NotFound(new { message = "Teacher not found" });

            var teacherId = teacher.TeacherID;

            var today = DateTime.Today;
            var monthStart = new DateTime(today.Year, today.Month, 1);
            var monthEnd = monthStart.AddMonths(1);

            var attendances = await _context.attendances
                .Where(a => a.TeacherID == teacherId && a.Date >= monthStart && a.Date < monthEnd)
                .Select(a => new
                {
                    id = a.AttendanceID,
                    teacherId = a.TeacherID,
                    date = a.Date.ToString("yyyy-MM-dd"),
                    present = a.Present,
                    markedBy = a.MarkedBy,
                    markedAt = a.MarkedAt,
                    disputed = a.Disputed,
                    disputeReason = a.DisputeReason
                })
                .ToListAsync();

            return Ok(attendances);
        }

        // POST /teacher/get-bills
        [HttpGet("get-bills")]
        public async Task<IActionResult> GetBills()
        {
            var userId = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
            if (string.IsNullOrEmpty(userId) || !int.TryParse(userId, out int userID))
                return Unauthorized();

            var teacher = await _context.teachers
                .FirstOrDefaultAsync(t => t.UserID == userID);

            if (teacher == null)
                return NotFound(new { message = "Teacher not found" });

            var teacherId = teacher.TeacherID;

            var currentMonth = DateTime.UtcNow.ToString("yyyy-MM");
            var bills = await _context.bills
                .Where(b =>  b.Month==currentMonth  && b.TeacherID == teacherId)
                .ToListAsync();

            return Ok(bills);
        }

        [HttpPut("dispute-attendance")]
        public async Task<IActionResult> DisputeAttendence([FromBody] DisputeRequest request)
        {
            var userId = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
            if (string.IsNullOrEmpty(userId) || !int.TryParse(userId, out int userID))
                return Unauthorized();

            var teacher = await _context.teachers
                .FirstOrDefaultAsync(t => t.UserID == userID);

            if (teacher == null)
                return NotFound(new { message = "Teacher not found" });

            var teacherId = teacher.TeacherID;

            var record = await _context.attendances
                .FirstOrDefaultAsync(t => t.AttendanceID == request.attendanceId);

            if (record == null)
                return NotFound("Attendance not found");

            if (record.TeacherID != teacherId)
                return Unauthorized();


            record.Disputed = true;
            record.DisputeReason = request.reason;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Success!" });
        }

        [HttpPost("add-payment")]
        public async Task<IActionResult> ProcessPayment([FromBody] PaymentRequest request)
        {
            var userId = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
            if (string.IsNullOrEmpty(userId) || !int.TryParse(userId, out int userID))
                return Unauthorized();

            var teacher = await _context.teachers
                .FirstOrDefaultAsync(t => t.UserID == userID);

            if (teacher == null)
                return NotFound("Teacher not found");

            var record = await _context.bills
                .FirstOrDefaultAsync(b => b.BillId == request.billID);

            if (record == null)
                return NotFound("Bill not found");

            if (record.TeacherID != teacher.TeacherID)
                return Unauthorized();

            if (request.Amount <= 0)
                return BadRequest("Invalid amount");

            if (record.PaidAmount + request.Amount > record.TotalAmount)
                return BadRequest("Payment exceeds total bill");

            // Generate token only once
            if (string.IsNullOrEmpty(record.PaymentToken))
                record.PaymentToken = Guid.NewGuid().ToString("N");

            record.PaidAmount += request.Amount;
            record.isPaid = record.PaidAmount == record.TotalAmount;

            var payment = new Payment
            {
                BillId = record.BillId,
                Amount = request.Amount,
                PaymentToken = record.PaymentToken,
                CardNumber = request.cardNumber,
                PaidAt = DateTime.UtcNow,
                Status = (record.isPaid) ? "Complete" : "Partial"
            };

            _context.payments.Add(payment);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                paymentToken = record.PaymentToken,
            });
        }


        // PUT: /api/teacher/change-password/
        [HttpPut("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
        {
            var userId = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
            if (string.IsNullOrEmpty(userId) || !int.TryParse(userId, out int userID))
                return Unauthorized();

            var user = await _context.users
                .FirstOrDefaultAsync(u => u.UserID == userID);

            if (user == null)
                return NotFound();

            if (user.RoleID == 1)  //Admin Account
                return Unauthorized();

            if (string.IsNullOrWhiteSpace(dto.NewPassword) || dto.NewPassword.Length < 6)
                return BadRequest(new { message = "Password must be at least 6 characters long" });

            user.PasswordHash = _passwordHasher.HashPassword(user, dto.NewPassword);
            user.IsDefaultPasswordChanged = true;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Password updated" });
        }
    }

    public class MonthRequest
    {
        public string Month { get; set; } = null!;
    }

    public class  DisputeRequest
    {
        public int attendanceId { get; set; }
        public string reason { get; set; } = null!;
    }

    public class PaymentRequest
    {
        public int billID { get; set; }
        public int Amount { get; set; }
        public string cardNumber { get; set; } = null!;
    }
}
