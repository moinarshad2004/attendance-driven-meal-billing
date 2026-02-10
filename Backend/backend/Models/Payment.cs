using System.ComponentModel.DataAnnotations.Schema;

namespace Mess_MS.Models
{
    public class Payment
    {
        public int PaymentId { get; set; }
        public int BillId { get; set; }
        public decimal Amount { get; set; }
        public string PaymentToken { get; set; } = "";
        public string CardNumber { get; set; } = "";
        public string Status { get; set; } = "";
        public DateTime PaidAt { get; set; } = DateTime.Now;

        [ForeignKey("BillId")]
        public Bill Bill { get; set; } = null!; // Navigation property

    }
}
