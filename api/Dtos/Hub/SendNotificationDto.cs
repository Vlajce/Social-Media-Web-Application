using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Notification;

namespace api.Dtos.Hub
{
    public class SendNotificationDto
    {
        public GetNotificationDto? Notification { get; set; }
        public List<string> UserNames { get; set; } = new List<string>();

    }
}