using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using api.Models;

namespace api.Dtos.Event
{
    public class CreateEventRequestDto
    {
        [Required]
        [MaxLength(50, ErrorMessage = "Name cannot be over 50 characters!")]
        public string? Name { get; set; }
        [Required]
        public DateTime Date { get; set; }
        [Required]
        [MaxLength(200, ErrorMessage = "Description cannot be over 200 characters!")]
        public string? Description { get; set; }
        [Required]
        [MaxLength(50, ErrorMessage = "Event cannot be over 50 characters!")]
        public string?  EventType { get; set; }
    }
}