using System.ComponentModel.DataAnnotations;

namespace api.Models{
    public class FavoritePlaceUser
    {
        [Key]
        public int Id { get; set;}
        public int PlaceId { get; set; }
        public Place? Place { get; set; }
        public string? UserId { get; set; }
        public User? User { get; set; }
    }
}