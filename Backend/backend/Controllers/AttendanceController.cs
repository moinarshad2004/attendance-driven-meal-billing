using Mess_MS.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Mess_MS.Controllers
{ 
    [Route("api/attendance")]
    [ApiController]
    [Authorize(Policy = "AdminOnly")]
    public class AttendanceController : ControllerBase
    {
        private readonly MessDbContext _context;
        public AttendanceController(MessDbContext context)
        {
            _context = context;
        }


        // ============================
        // GET: /attendance/get-teachers
        // ============================
        [HttpGet("get-teachers")]
        public async Task<IActionResult> GetTeachers()
        {
            var teachers = await _context.teachers
                .Select(t => new
                {
                    id = t.TeacherID,
                    name = t.FullName,
                    department = t.Department, 
                })
                .ToListAsync();

            return Ok(teachers);
        }

        // ==============================
        // POST: /attendance/get-attendance
        // ==============================
        [HttpPost("get-attendance")]
        public async Task<IActionResult> GetAttendance([FromBody] GetAttendanceDto dto)
        {
            var date = DateTime.Parse(dto.date).Date;

            var attendance = await _context.attendances
                .Where(a => a.Date == date)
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

            return Ok(attendance);
        }

        // =================================
        // PUT: /attendance/mark-attendance
        // =================================
        [HttpPut("mark-attendance")]
        public async Task<IActionResult> MarkAttendance([FromBody] List<MarkAttendanceDto> dtoList)
        {
            foreach (var dto in dtoList)
            {
                var date = DateTime.Parse(dto.date).Date;

                var record = await _context.attendances.FirstOrDefaultAsync(a =>
                    a.TeacherID == dto.teacherId &&
                    a.Date == date);

                if (record == null)
                {
                    record = new Attendance
                    {
                        TeacherID = dto.teacherId,
                        Date = date,
                        Present = dto.present,
                        MarkedBy = dto.markedBy,
                        MarkedAt = DateTime.UtcNow
                    };

                    _context.attendances.Add(record);
                }
                else
                {
                    record.Present = dto.present;
                    record.MarkedBy = dto.markedBy;
                    record.MarkedAt = DateTime.UtcNow;
                    record.Disputed = false;
                    record.DisputeReason = null;
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Attendance marked" });
        }

        // =================================
        // PUT: /attendance/save-attendance
        // =================================
        [HttpPut("save-attendance")]
        public async Task<IActionResult> SaveAttendance([FromBody] SaveAttendanceDto dto)
        {
            var existing = await _context.attendances.FirstOrDefaultAsync(a => a.AttendanceID == dto.attendenceId);

            if (existing == null)
            {
                return NotFound(new
                {
                    error = "Attendance record not found",
                    attendanceId = dto.attendenceId
                });
            }
         
            existing.Present = dto.present;
            existing.Disputed = false;
            existing.DisputeReason = string.Empty;
            existing.MarkedBy = dto.markedBy;
            existing.MarkedAt = DateTime.UtcNow;
                
         
            await _context.SaveChangesAsync();
            return Ok(new { message = "Attendance saved" });
        }


        [HttpPost("stats")]
        public async Task<IActionResult> GetAttendanceStats([FromBody] AttendanceStatsRequest request)
        {
            var today = DateTime.Today;
            var monthString = request.Month ?? today.ToString("yyyy-MM");

            var parts = monthString.Split('-');
            var year = int.Parse(parts[0]);
            var month = int.Parse(parts[1]);

            var monthStart = new DateTime(year, month, 1);
            var monthEnd = monthStart.AddMonths(1);

            var query = _context.attendances.AsQueryable();

            var totalPresentInMonth = await query.CountAsync(a =>
                a.Date >= monthStart &&
                a.Date < monthEnd &&
                a.Present);

            var totalAbsentInMonth = await query.CountAsync(a =>
                a.Date >= monthStart &&
                a.Date < monthEnd &&
                !a.Present);

            var presentToday = await query.CountAsync(a =>
                a.Date >= today &&
                a.Date < today.AddDays(1) &&
                a.Present);

            var disputedRecords = await query
        .Where(a => a.Disputed)
        .Select(a => new
        {
            id = a.AttendanceID,
            teacherId = a.TeacherID,
            date = a.Date.ToString("yyyy-MM-dd"),
            present = a.Present,
            markedBy = a.MarkedBy,
            disputeReason = a.DisputeReason
        })
        .ToListAsync();

            return Ok(new
            {
                presentToday,
                totalPresentInMonth,
                totalAbsentInMonth,
                disputedRecords
            });
        }


    }

    public class MarkAttendanceDto
    {
        public int teacherId { get; set; }
        public string date { get; set; } = string.Empty;
        public bool present { get; set; }
        public int markedBy { get; set; }
    }

    public class SaveAttendanceDto
    {
        public int attendenceId { get; set; }
        public string date { get; set; } = string.Empty;
        public bool present { get; set; }
        public int markedBy { get; set; }
    }

    public class GetAttendanceDto
    {
        public string date { get; set; } = string.Empty;
    }

    public class AttendanceStatsRequest
    {
        public string? Month { get; set; }
    }
}
