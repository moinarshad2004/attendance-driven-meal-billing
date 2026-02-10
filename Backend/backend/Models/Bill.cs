using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Mess_MS.Models
{
    public class Bill
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int BillId { get; set; }
        [Required]
        public int TeacherID { get; set; }
        [Required]
        public string Month { get; set; } = ""; // YYYY-MM
        [Required]
        public int FoodDays { get; set; }
        [Required]
        public decimal FoodAmount { get; set; }
        [Required]
        public decimal WaterAmount { get; set; }
        [Required]
        public decimal PreviousDue { get; set; }
        [Required]
        public decimal TotalAmount { get; set; }
        [Required]
        public decimal PaidAmount { get; set; }
        public bool isPaid { get; set; } = false;
        public DateTime? PaidDate { get; set; }
        public string? PaymentToken { get; set; } = string.Empty;
        public DateTime? CreatedAt { get; set; } = DateTime.Now;
        [ForeignKey("TeacherID")]
        public Teacher Teacher { get; set; } = null!; // Navigation property


        //public ICollection<Payment> Payments { get; set; } = new List<Payment>();
    }
}
