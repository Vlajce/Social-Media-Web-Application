using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;

namespace api.Models
{
    public class User : IdentityUser
    {
        [Required]
        [MaxLength(25)]
        public string Name { get; set; } = string.Empty;
        [Required]
        [MaxLength(50)]
        public string LastName { get; set; } = string.Empty;
         public int? RefreshTokenId { get; set; }
        public RefreshToken? RefreshToken { get; set; }
        public int? PlaceId { get; set; }
        public Place? Place { get; set; }
        public Image? Image { get; set; }
        public List<User> Friends { get; set; } = new List<User>();
        public List<Comment> Comments { get; set; } = new List<Comment>();
        public List<NotificationUser> Notifications { get; set; } = new List<NotificationUser>();
        public List<EventUser> Events { get; set; } = new List<EventUser>();
        public List<PlaceUser> RatedPlaces { get; set; } = new List<PlaceUser>();
        public List<FavoritePlaceUser> FavoritePlaces { get; set; } = new List<FavoritePlaceUser>();


    }
}