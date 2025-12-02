using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Image;

namespace api.Dtos.User
{
    public class LogInResponseDto
    {
        public string? Id { get; set;}
        public string? UserName { get; set; }
        public string? Name { get; set; }
        public string? LastName { get; set; }
        public string? Email { get; set; }
        public GetImageDto? Image { get; set; }
        public string? AccessToken { get; set; }
        public int? PlaceId { get; set; }
        public IList<string>? Roles { get; set; }
        

    }
}