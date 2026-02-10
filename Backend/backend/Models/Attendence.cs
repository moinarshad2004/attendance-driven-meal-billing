using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Mess_MS.Models
{
    public class Attendance
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int AttendanceID { get; set; }

        [Required]
        public int TeacherID { get; set; }

        [Required]
        public DateTime Date { get; set; }

        [Required]
        public bool Present { get; set; } = false;

        // Admin who marked the attendance
        public int MarkedBy { get; set; }

        public DateTime? MarkedAt { get; set; }

        // Dispute tracking
        public bool Disputed { get; set; } = false;

        [MaxLength(250)]
        public string? DisputeReason { get; set; }

    }
}
