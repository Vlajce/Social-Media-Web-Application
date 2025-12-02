using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Event;
using api.Models;

namespace api.Mappers
{
    public static class EventMapper
    {
        public static Event ToEventFromCreateDTO(this CreateEventRequestDto eventDto, int? placeId)
        {
            return new Event
            {
                Name = eventDto.Name,
                Description = eventDto.Description,
                Date = eventDto.Date,
                EventType = eventDto.EventType,
                PlaceId = placeId,
                InterestedUsers = 0,
            };
        }

        public static GetEventDto ToEventDto(this Event eventModel)
        {
            return new GetEventDto
            {
                Id = eventModel.Id,
                Name = eventModel.Name,
                Description = eventModel.Description,
                Date = eventModel.Date,
                EventType = eventModel.EventType,
                InterestedUsers = eventModel.InterestedUsers,
                Place = eventModel.Place!.ToPlaceShortDto()
            };
        }
    }
}