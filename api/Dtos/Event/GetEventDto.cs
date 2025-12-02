using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Place;

namespace api.Dtos.Event
{
    public class GetEventDto
    {
        public int Id { get; set; }
        public string? Name { get; set; }
        public DateTime Date { get; set; }
        public string? Description { get; set; }
        public int InterestedUsers { get; set; }
        public string? EventType { get; set; }
        public GetPlaceShortDto? Place { get; set; } 
    }
}