using api.Dtos.Event;
using api.Extensions;
using api.Helpers;
using api.Interfaces;
using api.Mappers;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers
{
    [Route("api/event")]
    [ApiController]
    public class EventController : ControllerBase
    {
        private readonly IEventRepository _eventRepository;
        private readonly IPlaceRepository _placeRepository;
        private readonly UserManager<User> _userManager;

        public EventController(
            IEventRepository eventRepository, 
            IPlaceRepository placeRepository,
            UserManager<User> userManager)
        {
            _eventRepository = eventRepository;
            _placeRepository = placeRepository;
            _userManager = userManager;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] QueryObject query)
        {
            var pageCountAndEvents = await _eventRepository.GetAllEventsAsync(query);
            return Ok(pageCountAndEvents);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById([FromRoute] int id)
        {
            var eventt = await _eventRepository.GetEventByIdAsync(id);
            if(eventt == null)
                return NotFound();

            return Ok(eventt.ToEventDto());
        }

        [Authorize(Roles = "Manager")]
        [HttpPost()]
        public async Task<IActionResult> Create([FromBody] CreateEventRequestDto eventDto)
        {
            if(!ModelState.IsValid)
                return BadRequest(ModelState);

            var userName = User.GetUserName();
            var manager = await _userManager.FindByNameAsync(userName);

            var newEvent = eventDto.ToEventFromCreateDTO(manager!.PlaceId);

            var eventt = await _eventRepository.AddEventAsync(newEvent);

            return Ok(eventt!.ToEventDto());
            
        }

        [Authorize(Roles = "Manager")]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update([FromRoute] int id, [FromBody] UpdateEventRequestDto updateDto)
        {
            if(!ModelState.IsValid)
                return BadRequest();
            
            var userName = User.GetUserName();
            var manager = await _userManager.FindByNameAsync(userName);

            var eventt = await _eventRepository.UpdateEventAsync(id, updateDto, manager!.PlaceId);
            if(eventt == null) 
                return NotFound();

             return Ok(eventt.ToEventDto());
        }

        [Authorize(Roles = "Manager")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete([FromRoute] int id)
        {
            var userName = User.GetUserName();
            var manager = await _userManager.FindByNameAsync(userName);

            var eventt = await _eventRepository.DeleteEventAsync(id, manager!.PlaceId);

            if(eventt == null)
                return NotFound();

            return NoContent();
        }

        [Authorize(Roles = "User")]
        [HttpPost("addInterestedUser/{eventId:int}")]
        public async Task<IActionResult> AddInterestedUser([FromRoute] int eventId)
        {
            var userName = User.GetUserName();
            var user = await _userManager.FindByNameAsync(userName);

            if(await _eventRepository.IsAlreadyInterested(eventId, user!))
                return BadRequest("User is already interested");

            var eventt = await _eventRepository.AddInterestedUser(eventId, user!);

            if(eventt == null)
                return NotFound();

            return Ok("Interesed User added");
        }

        [Authorize(Roles = "User")]
        [HttpDelete("deleteInterestedUser/{eventId:int}")]
         public async Task<IActionResult> DeleteInterestedUser([FromRoute] int eventId)
        {
            var userName = User.GetUserName();
            var user = await _userManager.FindByNameAsync(userName);

            if(!await _eventRepository.IsAlreadyInterested(eventId, user!))
                return BadRequest("User is not already interested");

            var eventt = await _eventRepository.DeleteInterestedUser(eventId, user!);
            if(eventt == null)
                return NotFound();
        
            return Ok("Interesed User deleted");
        }

        [Authorize(Roles = "User")]
        [HttpGet("interestedFriends/{eventId:int}")]
        public async Task<IActionResult> InterestedFriends([FromRoute] int eventId)
        {
            var userName = User.GetUserName();
            var user = await _userManager.Users
                            .Include(u => u.Friends)
                            .FirstOrDefaultAsync(u => u.UserName == userName);

            if(!await _eventRepository.EventExists(eventId))
                return NotFound();

            var interestedFriends = await _eventRepository.InterestedFriends(eventId, user!);
            
            return Ok(interestedFriends.Select(u => u!.ToUserDto()));
        }
    }
}