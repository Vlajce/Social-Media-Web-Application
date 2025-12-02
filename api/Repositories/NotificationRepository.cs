using System.Collections.Generic;
using System.Linq;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using api.Data;
using api.Infrastructure;
using api.Models;
using api.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace api.Repository{
    public class NotificationRepository : INotificationRepository
    {
        public readonly ApplicationDBContext _context;
        private readonly UserManager<User> _userManager;

        public NotificationRepository(ApplicationDBContext context, UserManager<User> userManager)  
        {
            _context = context;
            _userManager = userManager;
        }

        public async Task<Notification?> Create(Notification notification, List<string> userNames)
        {
            _context.Notifications.Add(notification);
            if(notification.EventId != null){
                var eventt = await _context.Events
                                    .Include(e => e.Notifications)
                                    .FirstOrDefaultAsync(e => e.Id == notification.EventId);
                eventt!.Notifications.Add(notification);
                _context.Events.Update(eventt);
            }
            await _context.SaveChangesAsync();

            foreach(var userName in userNames)
            {
                var user = await _userManager.FindByNameAsync(userName);
                var userNotification = new NotificationUser
                {
                    User = user,
                    UserId = user!.Id,
                    Notification = notification,
                    NotificationId = notification.Id,
                };
                _context.UserNotifications.Add(userNotification);

                notification.Users.Add(userNotification);
                user.Notifications.Add(userNotification);

                await _userManager.UpdateAsync(user);
                _context.Notifications.Update(notification);
                await _context.SaveChangesAsync();
            }
            return await _context.Notifications
                            .Include(n => n.Event)
                            .ThenInclude(e => e!.Place)
                            .ThenInclude(p => p!.Images)
                            .Include(c => c.CreatedBy)
                            .ThenInclude(u => u!.Image)
                            .FirstOrDefaultAsync(n => n.Id == notification.Id);
        }

        public async Task<List<Notification?>> GetAllUserNotifications(string userId)
        {
            return await _context.UserNotifications.Include(n => n.Notification)
                                                    .ThenInclude(n => n!.Event)
                                                    .ThenInclude(e => e!.Place)
                                                    .ThenInclude(p => p!.Images)
                                                    .Include(n => n.Notification)
                                                    .ThenInclude(n => n!.CreatedBy)
                                                    .ThenInclude(u => u!.Image)
                                            .Where(u => u.UserId!.Equals(userId) && !u.IsRead)
                                            .Select(u => u.Notification)
                                            .ToListAsync();
        }

        public async Task<List<Notification?>> GetUserNotifications(string userId, string type)
        {
            return await _context.UserNotifications.Include(n=>n.Notification)
                                                    .ThenInclude(n => n!.Event)
                                                    .ThenInclude(e => e!.Place)
                                                    .ThenInclude(p => p!.Images)
                                                    .Include(n => n.Notification)
                                                    .ThenInclude(n => n!.CreatedBy)
                                                    .ThenInclude(u => u!.Image)
                                            .Where(u => u.UserId!.Equals(userId) && !u.IsRead
                                                    && u.Notification!.Type == type)
                                            .Select(u => u.Notification)
                                            .ToListAsync();
        }

        public async Task<Notification?> ReadNotification(int notificationId, string userId)
        {
            var notification = await _context.UserNotifications.Include(u => u.Notification)
                                                                .ThenInclude(n => n!.Event)
                                                                .ThenInclude(e => e!.Place)
                                                                .ThenInclude(p => p!.Images)
                                                                .Include(n => n.Notification)
                                                                .ThenInclude(n => n!.CreatedBy)
                                                                .ThenInclude(u => u!.Image)
                                                        .Where(u => u.NotificationId == notificationId
                                                                && u.UserId == userId && !u.IsRead)
                                                        .FirstOrDefaultAsync();
            if(notification == null || userId != notification.UserId)
                return null;
            notification.IsRead = true;
            _context.UserNotifications.Update(notification);
            await _context.SaveChangesAsync();
            return notification.Notification;
        }
    }
}