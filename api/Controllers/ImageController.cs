using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Event;
using api.Extensions;
using api.Interfaces;
using api.Mappers;
using api.Models;
using api.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using Microsoft.Identity.Client;

namespace api.Controllers
{
    [Route("api/image")]
    [ApiController]
    public class ImageController : ControllerBase
    {
        private readonly IImageRepository _imageRepository;
        private readonly IPlaceRepository _placeRepository;
        private readonly ICloudService _cloudService;
        private readonly UserManager<User> _userManager;

        public ImageController(IImageRepository imageRepository,
                             IPlaceRepository placeRepository,
                             ICloudService cloudService,
                             UserManager<User> userManager)
        {
            _imageRepository = imageRepository;
            _placeRepository = placeRepository;
            _cloudService = cloudService;
            _userManager = userManager;
        }

        [HttpGet("{placeId:int}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> GetByPlaceId([FromRoute] int placeId)
        {
            var images = await _imageRepository.GetAllImagesByPlaceIdAsync(placeId);

            if(images == null)
                return NotFound();

            return Ok(images.Select(i => i.ToImageDto()));
        }

        [HttpPost("addPlaceImage/{isLogo:bool}")]
        [Authorize(Roles = "Manager")]
        public async Task<IActionResult> CreatePlaceImage(IFormFile image , bool isLogo)
        {
            var userName = User.GetUserName();
            var menager = await _userManager.Users
                                    .Include(u => u.Place)
                                    .FirstOrDefaultAsync(u => string.Equals(u.UserName, userName));
                                        
            if(menager!.Place == null)
                return BadRequest("Place does not exist");

            var logo = await _imageRepository.GetPlaceLogo((int)menager.PlaceId!);
            if(isLogo && logo != null)
            {
                _cloudService.DeleteImageAsync(logo!.ImageId!);
                await _imageRepository.DeleteImageAsync(logo.Id);
            }

            var fileNameToSave = _cloudService.GetFileNameToSave(image.FileName);
            var fileId = await _cloudService.UploadImageAsync(image, fileNameToSave);
            var newImage = new Image
            {
                ImageId = fileId,
                Url = $"https://drive.google.com/thumbnail?id={fileId}&sz=w1000",
                SavedName = fileNameToSave,
                PlaceId = menager.PlaceId,
                Place = menager.Place,
                IsLogo = isLogo,
            };
            var tmpImage = await _imageRepository.AddImageAsync(newImage);
            await _placeRepository.UpdatePlaceImagesAsync((int)menager.PlaceId!, tmpImage);

            return Ok(tmpImage.ToImageDto());
        }

        [HttpPut("addUserImage")]
        [Authorize(Roles = "User, Manager")]
        public async Task<IActionResult> CreateUserImage(IFormFile image)
        {
            var userName = User.GetUserName();
            var user = await _userManager.Users
                                    .Include(u => u.Image)
                                    .FirstOrDefaultAsync(u => string.Equals(u.UserName, userName));
                                                                            
            if(user!.Image != null)
            {
                _cloudService.DeleteImageAsync(user.Image.ImageId!);
                await _imageRepository.DeleteImageAsync(user.Image.Id);
            }

            var fileNameToSave = _cloudService.GetFileNameToSave(image.FileName);
            var fileId = await _cloudService.UploadImageAsync(image, fileNameToSave);
            var newImage = new Image
            {
                ImageId = fileId,
                Url = $"https://drive.google.com/thumbnail?id={fileId}&sz=w1000",
                SavedName = fileNameToSave,
                UserId = user.Id,
                User = user,
            };
            user.Image = await _imageRepository.AddImageAsync(newImage);
            await _userManager.UpdateAsync(user);

            return Ok(user.Image.ToImageDto());
        }

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "User, Manager")]
        public async Task<IActionResult> Delete([FromRoute] int id)
        {
            var image = await _imageRepository.GetImageByIdAsync(id);
            if(image == null)
                return NotFound();

            var userName = User.GetUserName();
            var user = await _userManager.FindByNameAsync(userName);

            if(image.UserId != null && image.UserId != user!.Id)
                return Forbid();
            if(image.PlaceId != null && image.PlaceId != user!.PlaceId)
                return Forbid();

            _cloudService.DeleteImageAsync(image!.ImageId!);
            await _imageRepository.DeleteImageAsync(id);

            return NoContent();
        }

    }
}