using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace api.Dtos.User
{
    public class UpdateUserRequestDto
    {
        [Required]
        [MaxLength(25)]
        public string? UserName { get; set; }
        [MaxLength(25)]
        [Required]
        public string? Name { get; set; }
        [MaxLength(50)]
        [Required]
        public string? LastName { get; set; }
        [Required]
        [EmailAddress]
        public string? Email { get; set; }
    }
}