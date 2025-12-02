using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Comment;
using api.Dtos.Image;
using api.Dtos.User;
using api.Models;

namespace api.Dtos.Place
{
    public class GetPlaceDto
    {
        public int Id { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? Address { get; set; }
        public string? Type { get; set; }
        public string? OpeningTime { get; set; }
        public string? ClosingTime { get; set; }
        public string? InstagramURL { get; set; }
        public string? PhoneNumber { get; set; }
        public double? AverageRating { get; set; }
        public string? Email { get; set; }
        public bool? Approved { get; set; }
        public List<GetImageDto>? Images { get; set; }
        public List<GetUserDto>? FavoriteUsers { get; set; }

    }
}