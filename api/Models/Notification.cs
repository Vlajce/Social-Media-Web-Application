using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace api.Models{
    public class Notification
    {
        [Key]
        public int Id { get; set; }
        public string? Text { get; set; }
        public string? Type { get; set; }
        public User? CreatedBy { get; set; }
        public int? EventId { get; set; }
        public Event? Event { get; set; }
        public List<NotificationUser> Users { get; set; } = new List<NotificationUser>();
    }
}