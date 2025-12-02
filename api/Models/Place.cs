using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace api.Models
{
    public class Place
    {
        [Key]
        public int Id { get; set; }
        [Required]
        [MaxLength(50)]
        public string? Name { get; set; }
        [Required]
        [MaxLength(1000)]
        public string? Description { get; set; }
        [Required]
        [MaxLength(100)]
        public string? Address { get; set; }
        [Required]
        [MaxLength(30)]
        public string? Type { get; set; }
        [Required]
        public string? OpeningTime { get; set; }
        [Required]
        public string? ClosingTime { get; set; }
        public bool Approved { get; set; } = false;
        public string InstagramURL { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public double AverageRating { get; set; } = 1.0;
        public List<Event> Events { get; set; } = new List<Event>();
        public List<Image> Images { get; set; } = new List<Image>();
        public List<Comment> Comments { get; set; } = new List<Comment>();
        public List<PlaceUser> Users { get; set; } = new List<PlaceUser>();
        public List<FavoritePlaceUser> FavoriteUsers { get; set; } = new List<FavoritePlaceUser>();
        public User? Manager { get; set; }
    }
}