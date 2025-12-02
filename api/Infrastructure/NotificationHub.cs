using api.Models;
using Microsoft.AspNetCore.SignalR;
using api.Extensions;
using api.Dtos.Hub;
using System.Text.RegularExpressions;

namespace api.Infrastructure{
    public class NotificationHub : Hub
    {
        public async Task SendNotificationToUsers(SendNotificationDto sendNotificationDto)
        {
            Console.WriteLine(Context.ConnectionId);
            foreach (var userName in sendNotificationDto.UserNames)
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, userName);
                Console.WriteLine(userName);
                await Clients.Group(userName).SendAsync("ReceiveNotification", sendNotificationDto.Notification);
                await Groups.RemoveFromGroupAsync(Context.ConnectionId, userName);
            }
        }
        public async Task CreateOwnGroup(string userName)
        {
            Console.WriteLine(userName);
            Console.WriteLine(Context.ConnectionId);
            await Groups.AddToGroupAsync(Context.ConnectionId, userName);
        }
    }
}