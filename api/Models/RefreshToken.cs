using System.ComponentModel.DataAnnotations;

namespace api.Models{
    public class RefreshToken
    {
        [Key]
        public int Id { get; set;}
        [Required]
        public string? Token { get; set; }
        public DateTime? Created { get; set; } = DateTime.Now;
        [Required]
        public DateTime? Expires { get; set; } 
        public User? User { get; set; }
    }
}