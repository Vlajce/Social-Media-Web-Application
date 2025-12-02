using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace api.Models
{
    public class Event
    {
        [Key]
        public int Id { get; set; }
        [Required]
        [MaxLength(50)]
        public string? Name { get; set; }
        [Required]
        public DateTime Date { get; set; }
        [Required]
        [MaxLength(200)]
        public string? Description { get; set; }
        [Required]
        [MaxLength(50)]
        public string? EventType { get; set; }
        public int InterestedUsers { get; set;} = 0;
        public List<Notification> Notifications { get; set; } = new List<Notification>();
        public int? PlaceId { get; set; }
        public Place? Place { get; set; }
        public List<EventUser> Users { get; set; } = new List<EventUser>();
    }
}