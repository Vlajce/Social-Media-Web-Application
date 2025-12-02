using System.ComponentModel.DataAnnotations;

namespace api.Dtos.Event
{
    public class CreateNotificationRequestDto
    {
        [Required]
        public string? Text { get; set; }
        [Required]
        [MaxLength(50, ErrorMessage = "Type cannot be over 50 characters!")]
        public string? Type { get; set; }
        public int? EventId { get; set; }
        public List<string> UserNames { get; set; } = new List<string>();   
    }
}