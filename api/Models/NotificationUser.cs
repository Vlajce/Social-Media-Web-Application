using System.ComponentModel.DataAnnotations;

namespace api.Models{
    public class NotificationUser
    {
        [Key]
        public int Id { get; set;}
        public int NotificationId { get; set; }
        public Notification? Notification { get; set; }
        public string? UserId { get; set; }
        public User? User { get; set; }
        public bool IsRead { get; set; } = false;
    }
}