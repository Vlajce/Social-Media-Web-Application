using System.Collections.Generic;
using api.Models;

namespace api.Repository{
    public interface INotificationRepository
    {
        Task<List<Notification?>> GetAllUserNotifications(string userId);
        Task<List<Notification?>> GetUserNotifications(string userId, string type);
        Task<Notification?> Create(Notification notification, List<string> userNames);
        Task<Notification?> ReadNotification(int notificationId, string userId);
    }
}