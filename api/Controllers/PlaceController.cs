using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Place;
using api.Extensions;
using api.Interfaces;
using api.Mappers;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers
{
    [Route("api/place")]
    [ApiController]
    public class PlaceController : ControllerBase
    {
        private readonly IPlaceRepository _placeRepository;
        private readonly UserManager<User> _userManager;

        public PlaceController(IPlaceRepository placeRepository, UserManager<User> userManager)
        {
            _placeRepository = placeRepository;
            _userManager = userManager;
        }

        [HttpGet()]
        public async Task<IActionResult> GetAll([FromQuery] string? searchInput)
        {
            var places = await _placeRepository.GetAllPlacesAsync(searchInput);
            return Ok(places.Select(p => p.ToPlaceDto()));
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById([FromRoute] int id)
        {
            var place = await _placeRepository.GetPlaceByIdAsync(id);
            if (place == null)
                return NotFound();

            return Ok(place.ToPlaceDto());
        }

        [HttpPut()]
        [Authorize(Roles = "Manager")]
        public async Task<IActionResult> Update([FromBody] UpdatePlaceRequestDto updateDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userName = User.GetUserName();
            var manager = await _userManager.FindByNameAsync(userName);

            var place = await _placeRepository.UpdatePlaceAsync(manager!.PlaceId, updateDto);

            if (place == null)
                return NotFound();

            return Ok(place.ToPlaceDto());
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete([FromRoute] int id)
        {
            var place = await _placeRepository.DeletePlaceAsync(id);

            if (place == null)
                return NotFound();

            return NoContent();
        }

        [Authorize(Roles = "User")]
        [HttpPut("rate/{placeId:int}/{grade:int}")]
        public async Task<IActionResult> AddGrade([FromRoute] int placeId, int grade)
        {
            if (grade > 5 || grade < 0)
                return BadRequest("Grade must be over 0 or less than 5");
            var userName = User.GetUserName();
            var user = await _userManager.FindByNameAsync(userName);

            var place = await _placeRepository.AddGradeAsync(placeId, grade, user!);

            if (place == null)
                return NotFound();

            return Ok(place.AverageRating);
        }

        [HttpGet("myGrade/{placeId}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> GetMyGrade(int placeId)
        {
            var userName = User.GetUserName();
            var user = await _userManager.FindByNameAsync(userName);
            return Ok(await _placeRepository.GetMyGrade(user!.Id, placeId));
        }
        [Authorize(Roles = "Admin")]
        [HttpPut("approve/{placeId:int}")]
        public async Task<IActionResult> ApprovePlace([FromRoute] int placeId)
        {

            var place = await _placeRepository.ApprovePlaceAsync(placeId);

            if (place == null)
                return NotFound();

            return Ok(place.Approved);
        }

        [Authorize(Roles = "User")]
        [HttpPost("addFavoriteUser/{placeId:int}")]
        public async Task<IActionResult> AddFavoriteUser([FromRoute] int placeId)
        {
            var userName = User.GetUserName();
            var user = await _userManager.FindByNameAsync(userName);

            var place = await _placeRepository.AddFavoriteUser(placeId, user!);

            if(place == null)
                return NotFound();

            return Ok("Favorite User added");
        }
        
        [Authorize(Roles = "User")]
        [HttpDelete("deleteFavoriteUser/{placeId:int}")]
         public async Task<IActionResult> DeleteFavoriteUser([FromRoute] int placeId)
        {
            var userName = User.GetUserName();
            var user = await _userManager.FindByNameAsync(userName);

            var eventt = await _placeRepository.DeleteFavoriteUser(placeId, user!);
            if(eventt == null)
                return NotFound();
        
            return Ok("Favorite User deleted");
        }
    }
}