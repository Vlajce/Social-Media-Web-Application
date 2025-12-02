using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Event;
using api.Helpers;
using api.Models;

namespace api.Interfaces
{
    public interface IEventRepository
    {
        Task<Object> GetAllEventsAsync(QueryObject queryObject);
        Task<Event?> GetEventByIdAsync(int eventId);
        Task<Event?> AddEventAsync(Event newEvent);
        Task<Event?> UpdateEventAsync(int eventId, UpdateEventRequestDto updateDto, int? placeId);
        Task<Event?> DeleteEventAsync(int eventId, int? placeId);
        Task<Event?> AddInterestedUser(int eventId, User user);
        Task<Event?> DeleteInterestedUser(int eventId, User user);
        Task<List<User?>> InterestedFriends(int eventId, User user);
        Task<bool> EventExists(int eventId);
        Task<bool> IsAlreadyInterested(int eventId, User user);
    }
}