using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Mess_MS.Models
{
    public class Configuration
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public decimal MonthlyWaterBill { get; set; }
        public decimal? WaterBillPerPerson { get; set; }

        public DateTime? UpdatedAt { get; set; }
    }
}
