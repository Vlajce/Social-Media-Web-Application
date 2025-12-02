using System;
using System.Collections.Generic;
using System.Diagnostics.Tracing;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Event;
using api.Dtos.Notification;
using api.Models;

namespace api.Mappers
{
    public static class NotificationMapper
    {
        public static Notification ToNotificationFromCreateDto(this CreateNotificationRequestDto notificationDto, User user, Event? eventt)
        {
            return new Notification
            {
                Text = notificationDto.Text,
                Type = notificationDto.Type,
                EventId = eventt != null ? eventt.Id : null, 
                Event = eventt,
                CreatedBy = user
            };
        }

        public static GetNotificationDto ToNotificationDto(this Notification notification)
        {
            return new GetNotificationDto
            {
                Id = notification.Id,
                Text = notification.Text,
                Type = notification.Type,
                Event = notification.Event != null ? notification.Event.ToEventDto() : null,
                CreatedBy = notification.CreatedBy!.ToUserDto()
            };
        }
    }
}