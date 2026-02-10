using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Mess_MS.Models
{
    public class MenuItem
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int MenuId { get; set; }

        [Required]
        [MaxLength(100)]
        public string Item { get; set; }

        // navigation property
        [ForeignKey("MenuId")]
        public virtual Menu? menu { get; set; }
    }
}
