using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace api.Dtos.User
{
    public class RegisterManagerDto
    {
        [Required]
        [MaxLength(25)]
        public string? UserName { get; set; }
        [Required]
        [EmailAddress]
        public string? Email { get; set; }
        [Required]
        public string? Password { get; set; }
        [Required]
        [MaxLength(25)]
        public string ManagerName { get; set; } = string.Empty;
        [Required]
        [MaxLength(50)]
        public string ManagerLastName { get; set; } = string.Empty;
        [Required]
        [MaxLength(50)]
        public string? PlaceName { get; set; }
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
        public string InstagramURL { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        [Required]
        public IList<IFormFile>? Images { get; set; }
        [Required]
        public IFormFile? Logo { get; set; }
    }
}