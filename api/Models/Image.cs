using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace api.Models
{
    public class Image
    {
        [Key]
        public int Id { get; set; }
        [Required]
        public string? ImageId { get; set; }
        [Required]
        public string? Url { get; set; }
        [Required]
        public string? SavedName { get; set; }
        [Required]
        public bool IsLogo { get; set;} = false;
        public int? PlaceId { get; set; }
        public Place? Place { get; set; }
        public string? UserId { get; set; }
        public User? User { get; set; }

    }
}