using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Image;

namespace api.Dtos.User
{
    public class SearchResponseDto
    {
        public string? Id { get; set;}
        public string? UserName { get; set; }
        public string? Name { get; set; }
        public string? LastName { get; set; }
        public string? ImageUrl { get; set; }
    }
}