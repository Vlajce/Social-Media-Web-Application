using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using api.Dtos.Event;
using api.Dtos.User;

namespace api.Dtos.Notification{
    public class GetNotificationDto
    {
        public int Id { get; set; }
        public string? Text { get; set; }
        public string? Type { get; set; }
        public GetEventDto? Event { get; set; }
        public GetUserDto? CreatedBy { get; set; }
    }
}