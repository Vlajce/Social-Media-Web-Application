using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace api.Dtos.User
{
    public class LogInDto
    {
        [Required]
        [MaxLength(25)]
        public string? UserName { get; set; }
        [Required]
        public string? Password { get; set; }
    }
}