using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using api.Dtos.Event;
using api.Helpers;
using api.Interfaces;
using api.Mappers;
using api.Models;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Any;

namespace api.Repositories
{
    public class EventRepository : IEventRepository
    {
        private readonly ApplicationDBContext _context;
        private readonly UserManager<User> _userManager;
        public EventRepository(ApplicationDBContext context,
                            UserManager<User> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        public async Task<Object> GetAllEventsAsync(QueryObject query)
        {
            var events = _context.Events
                    .Include(e => e.Place)
                    .ThenInclude(p => p!.Images)
                    .Where(p => p.Date.Date >= DateTime.Now.Date)
                    .AsQueryable();


            if(query.PlaceId != null)
            {
                events = events.Where(e => e.PlaceId == query.PlaceId);
            }
            
            if(!string.IsNullOrEmpty(query.EventType))
            {
                events = events.Where(e => e.EventType!.Contains(query.EventType));
            }
            
            if(query.SortType == 1)
                events = events.OrderBy(e => e.Date.Date);
            else if(query.SortType == 2)
                events = events.OrderByDescending(e => e.Date.Date);
            else if (query.SortType == 3)
                events = events.OrderByDescending(e => e.InterestedUsers);
            else if(query.SortType == 4)
                events = events.OrderBy(e => e.InterestedUsers);

            var skipNumber = (query.PageNumber - 1) * query.PageSize;

            var pageCount = (int)Math.Ceiling((double)events.Count() / query.PageSize);
            var pageEvents = await events.Skip(skipNumber).Take(query.PageSize).ToListAsync();

            return new {
                Events = pageEvents.Select(e => e.ToEventDto()),
                PageCount = pageCount
            };
        }

        public async Task<Event?> GetEventByIdAsync(int eventId)
        {
            return await _context.Events
                                .Include(e => e.Place)
                                .ThenInclude(p => p!.Images)
                                .FirstOrDefaultAsync(e => e.Id == eventId);
        }

        public async Task<Event?> AddEventAsync(Event newEvent)
        {
            var place = await _context.Places
                        .Include(p => p.Events)
                        .FirstOrDefaultAsync(p => p.Id == newEvent.PlaceId);
            newEvent.Place = place;
            place!.Events.Add(newEvent);
            _context.Places.Update(place);
            await _context.Events.AddAsync(newEvent);
            await _context.SaveChangesAsync();
            
            return await GetEventByIdAsync(newEvent.Id);
        }

        public async Task<Event?> UpdateEventAsync(int eventId, UpdateEventRequestDto updateDto, int? placeId)
        {
            var eventt = await _context.Events.FindAsync(eventId);
            if (eventt == null || eventt.PlaceId != placeId)
                return null;

            eventt.Name = updateDto.Name;
            eventt.Description = updateDto.Description;
            eventt.Date = updateDto.Date;
            eventt.EventType = updateDto.EventType;

            _context.Events.Update(eventt);
            await _context.SaveChangesAsync();

            return await GetEventByIdAsync(eventt.Id);
        }

        public async Task<Event?> DeleteEventAsync(int eventId, int? placeId)
        {
            var eventt = await _context.Events.FindAsync(eventId);
            if(eventt == null || eventt.PlaceId != placeId)
                return null;

            _context.Events.Remove(eventt);
            await _context.SaveChangesAsync();

            return eventt;
        }

        public async Task<Event?> AddInterestedUser(int eventId, User user)
        {
            var eventt = await _context.Events.FindAsync(eventId);
            if(eventt == null)
                return null;
            var newEventUser = new EventUser
            {
                UserId = user.Id,
                User = user,
                Event = eventt,
                EventId = eventt.Id
            };
            await _context.EventUsers.AddAsync(newEventUser);
            user.Events.Add(newEventUser);
            eventt.Users.Add(newEventUser);
            eventt.InterestedUsers += 1;

            _context.Events.Update(eventt);
            await _userManager.UpdateAsync(user);

            await _context.SaveChangesAsync();
            return eventt;
        }
        public async Task<Event?> DeleteInterestedUser(int eventId, User user)
        {
            var eventt = await _context.Events.FindAsync(eventId);
            if(eventt == null)
                return null;
            
            var eventUser = await _context.EventUsers
                                .FirstOrDefaultAsync(x => x.UserId == user.Id 
                                                    && x.EventId == eventt.Id);

            _context.EventUsers.Remove(eventUser!);

             eventt.InterestedUsers -= 1;
            _context.Events.Update(eventt);

            await _context.SaveChangesAsync();
            return eventt;
        }
        public async Task<bool> EventExists(int eventId)
        {
            return await _context.Events.AnyAsync(e => e.Id == eventId);
        }
        public async Task<bool> IsAlreadyInterested(int eventId, User user)
        {
            return await _context.EventUsers.AnyAsync(e => e.EventId == eventId
                                                        && e.UserId == user.Id);
        }
        public async Task<List<User?>> InterestedFriends(int eventId, User user)
        {
            var friends = user.Friends;
            return await _context.EventUsers.Include(e => e.User)
                                            .ThenInclude(u => u!.Image)
                                            .Where(e => e.EventId == eventId
                                                    && friends.Contains(e.User!))
                                            .Select(e => e.User)
                                            .ToListAsync();
        }
    }
}