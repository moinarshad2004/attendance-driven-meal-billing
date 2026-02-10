using Mess_MS.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Mess_MS.Controllers
{
    [Route("api/Teacher_Manage")]
    [ApiController]
    [Authorize(Policy = "AdminOnly")]
    public class Teacher_ManageController : ControllerBase
    {
        private readonly MessDbContext _context;
        private readonly IPasswordHasher<User> _passwordHasher;

        public Teacher_ManageController(MessDbContext context, IPasswordHasher<User> passwordHasher)
        {
            _context = context;
            _passwordHasher = passwordHasher;
        }

        // GET /api/Teacher_Manage/get-teachers
        [HttpGet("get-teachers")]
        public async Task<IActionResult> GetTeachers()
        {
            var teachers = await _context.teachers
    .Include(t => t.User)
    .Select(t => new
    {
        t.TeacherID,
        t.FullName,
        t.Department,
        t.ContactNo,
        t.UserID,
        t.User.Username
    })
    .ToListAsync();

            return Ok(teachers);
        }

        // POST /api/Teacher_Manage/add-teacher
        [HttpPost("add-teacher")]
        public async Task<IActionResult> AddTeacher([FromBody] CreateTeacherDto dto)
        {
            if (string.IsNullOrEmpty(dto.FullName) || string.IsNullOrEmpty(dto.Department) || string.IsNullOrEmpty(dto.PhoneNumber) || string.IsNullOrEmpty(dto.UserName))
                return BadRequest(new { message = "Invalid Request" });

            if (string.IsNullOrWhiteSpace(dto.password) || dto.password.Length < 6)
                return BadRequest(new { message = "Password must be at least 6 characters long" });

            var user = new User
            {
                Username = dto.UserName,
                PasswordHash = _passwordHasher.HashPassword(null, dto.password),
                RoleID = 2,  //Teacher
                IsDefaultPasswordChanged = false,
            };

            _context.users.Add(user);
            await _context.SaveChangesAsync();

            var teacher = new Teacher
            {
                UserID = user.UserID,
                FullName = dto.FullName,
                Department = dto.Department,
                ContactNo = dto.PhoneNumber,
            };

            _context.teachers.Add(teacher);
            await _context.SaveChangesAsync();

            return Ok(new { teacherId = teacher.TeacherID, userId = teacher.UserID });
        }

        // PUT /api/Teacher_Manage/edit-teacher/{id}
        [HttpPut("edit-teacher/{id}")]
        public async Task<IActionResult> EditTeacher(int id, [FromBody] EditTeacherDto dto)
        {
            if (string.IsNullOrEmpty(dto.FullName) || string.IsNullOrEmpty(dto.Department) || string.IsNullOrEmpty(dto.PhoneNumber) || string.IsNullOrEmpty(dto.UserName))
                return BadRequest(new { message = "Invalid Request" });


            var teacher = await _context.teachers.Include(t => t.User).FirstOrDefaultAsync(t => t.TeacherID == id);

            if (teacher == null || teacher.User == null)
                return NotFound();

            teacher.FullName = dto.FullName;
            teacher.Department = dto.Department;
            teacher.ContactNo = dto.PhoneNumber;

            teacher.User.Username = dto.UserName;

            await _context.SaveChangesAsync();


            return Ok();
        }

        // DELETE /api/Teacher_Manage/rm-user/{id}
        [HttpDelete("rm-user/{id}")]
        public async Task<IActionResult> RemoveUser(int id)
        {
            var user = await _context.users.FindAsync(id);
            if (user == null)
                return NotFound();

            _context.users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok();
        }

        // PUT: /api/Teacher_Manage/change-password/{id}
        [HttpPut("change-password/{id}")]
        public async Task<IActionResult> ChangePassword(int id,[FromBody] ChangePasswordDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.NewPassword) || dto.NewPassword.Length < 6)
                return BadRequest(new { message = "Password must be at least 6 characters long" });

            var user = await _context.users.FindAsync(id);

            if (user == null)
                return NotFound();

            if (user.RoleID == 1)  //Admin Account
                return Unauthorized();


            user.PasswordHash = _passwordHasher.HashPassword(user, dto.NewPassword);
            user.IsDefaultPasswordChanged = false;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Password updated" });
        }

        // GET /api/Teacher_Manage/count
        [HttpGet("count")]
        public async Task<IActionResult> GetTeacherCount()
        {
            var count = await _context.teachers.CountAsync();
            return Ok(new { count });
        }
    }

    public class ChangePasswordDto
    {
        public string NewPassword { get; set; }
    }

    public class CreateTeacherDto
    {
        public string UserName { get; set; }
        public string password { get; set; }
        public string FullName { get; set; }
        public string Department { get; set; }
        public string PhoneNumber { get; set; }
    }

    public class EditTeacherDto
    {
        public string UserName { get; set; }
        public string FullName { get; set; }
        public string Department { get; set; }
        public string PhoneNumber { get; set; }
    }


}
