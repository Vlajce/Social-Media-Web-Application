using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Place;
using api.Interfaces;
using api.Mappers;
using api.Models;
using Microsoft.AspNetCore.Mvc;
using api.Repository;
using Microsoft.AspNetCore.Identity;
using api.Extensions;
using api.Dtos.Event;
using api.Infrastructure;
using Microsoft.AspNet.SignalR;
using api.Dtos.Notification;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers
{
    [Route("api/notification")]
    [ApiController]
    public class NotificationController : ControllerBase
    {
        private readonly IEventRepository _eventRepository;
        private readonly INotificationRepository _notificationRepository;
        private readonly UserManager<User> _userManager;
        public NotificationController(INotificationRepository notificationRepository,
                                        UserManager<User> userManager,
                                        IEventRepository eventRepository)
        {
            _notificationRepository = notificationRepository;
            _userManager = userManager;
            _eventRepository = eventRepository;
        }

        [HttpGet]
        [Authorize(Roles = "User, Manager")]
        public async Task<IActionResult> GetAll()
        {
            var userName = User.GetUserName();
            var user = await _userManager.FindByNameAsync(userName);
            var notifications = await _notificationRepository.GetAllUserNotifications(user!.Id);

            return Ok(notifications.Select(n => n!.ToNotificationDto()));
        }

        [HttpGet("{type}")]
        [Authorize(Roles = "User, Manager")]
        public async Task<IActionResult> GetByType([FromRoute] string type)
        {
            var userName = User.GetUserName();
            var user = await _userManager.FindByNameAsync(userName);
            var notifications = await _notificationRepository.GetUserNotifications(user!.Id, type);

            return Ok(notifications.Select(n => n!.ToNotificationDto()));
        }

        [HttpPost()]
        [Authorize(Roles = "User, Manager")]
        public async Task<IActionResult> Create([FromBody] CreateNotificationRequestDto notificationDto)
        {
            if(!ModelState.IsValid)
                return BadRequest(ModelState);
            
            var userName = User.GetUserName();
            var user = await _userManager.FindByNameAsync(userName);

            Event? eventt = null;
            if(notificationDto.EventId != null)
                eventt = await _eventRepository.GetEventByIdAsync((int)notificationDto.EventId);



            var notification = notificationDto.ToNotificationFromCreateDto(user!, eventt);
            var newNotification = await _notificationRepository.Create(notification, notificationDto.UserNames);

            return Ok(newNotification!.ToNotificationDto());
        }

        [HttpPut("{id:int}")]
        [Authorize(Roles = "User, Manager")]
        public async Task<IActionResult> Update([FromRoute] int id)
        {
            var userName = User.GetUserName();
            var user = await _userManager.FindByNameAsync(userName);

            var result = await _notificationRepository.ReadNotification(id, user!.Id);
            if(result == null)
                return Forbid();

            return NoContent();
        }
    }
}