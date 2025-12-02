using System.ComponentModel.DataAnnotations;

namespace api.Models{
    public class EventUser
    {
        [Key]
        public int Id { get; set;}
        public int EventId { get; set; }
        public Event? Event { get; set; }
        public string? UserId { get; set; }
        public User? User { get; set; }
    }
}