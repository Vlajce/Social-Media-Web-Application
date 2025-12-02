using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace api.Models
{
    public class Comment
    {
        [Key]
        public int Id { get; set; }
        [Required]
        [MaxLength(200)]
        public string? Title { get; set; } = string.Empty;
        [Required]
        [MaxLength(200)]
        public string? Content { get; set; } = string.Empty;
        public DateTime CreatedOn { get; set; } = DateTime.Now;
        public int? PlaceId { get; set; }
        public Place? Place { get; set; }
        public string? CreatedBy { get; set; }
        public User? User { get; set; }
    }
}