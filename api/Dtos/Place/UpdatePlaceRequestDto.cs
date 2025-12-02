using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;
using api.Models;

namespace api.Dtos.Place
{
    public class UpdatePlaceRequestDto
    {
        [Required]
        [MaxLength(50, ErrorMessage = "Name cannot be over 50 characters!")]
        public string? Name { get; set; }
        [Required]
        [MaxLength(1000, ErrorMessage = "Description cannot be over 1000 characters!")]
        public string? Description { get; set; }
        [Required]
        [MaxLength(100, ErrorMessage = "Adress cannot be over 100 characters!")]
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
    }
}