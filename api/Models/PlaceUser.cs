using System.ComponentModel.DataAnnotations;

namespace api.Models{
    public class PlaceUser
    {
        [Key]
        public int Id { get; set;}
        public int PlaceId { get; set; }
        public Place? Place { get; set; }
        public string? UserId { get; set; }
        public User? User { get; set; }
        public int Grade { get; set; }
    }
}