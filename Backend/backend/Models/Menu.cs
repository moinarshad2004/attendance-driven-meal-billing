using System.ComponentModel.DataAnnotations;

namespace Mess_MS.Models
{
    public class Menu
    {
        [Key]
        public int MenuId { get; set; }

        [Required]
        [MaxLength(9)]
        public string Day { get; set; }   

        [Required]
        public decimal Rate { get; set; } 

        // Navigation property for items
        public ICollection<MenuItem> Items { get; set; } = new List<MenuItem>();
    }
}
