using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using api.Dtos.User;
using api.Extensions;
using api.Interfaces;
using api.Mappers;
using api.Models;
using api.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Identity.Client;
using Microsoft.IdentityModel.Tokens;

namespace api.Controllers
{
    [Route("api/user")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly UserManager<User> _userManager;
        private readonly SignInManager<User> _signInManager;
        private readonly ITokenService _tokenService;
        private readonly ICloudService _cloudService;
        private readonly IPlaceRepository _placeRepository;
        private readonly IImageRepository _imageRepository;
        private readonly IEmailService _emailService;
        private readonly IRefreshTokenRepository _refreshTokenRepository;
        private readonly ICommentRepository _commentRepository;
        private readonly IEventRepository _eventRepository;
        private readonly ApplicationDBContext _context;

        public UserController(
            UserManager<User> userManager,
            ITokenService tokenervice,
            ICloudService cloudService,
            SignInManager<User> signInManager,
            IPlaceRepository placeRepository,
            IImageRepository imageRepository,
            IEmailService emailService,
            IRefreshTokenRepository refreshTokenRepository,
            ICommentRepository commentrepository,
            IEventRepository eventRepository,
            ApplicationDBContext context)
        {
            _userManager = userManager;
            _tokenService = tokenervice;
            _cloudService = cloudService;
            _signInManager = signInManager;
            _placeRepository = placeRepository;
            _imageRepository = imageRepository;
            _emailService = emailService;
            _refreshTokenRepository = refreshTokenRepository;
            _commentRepository = commentrepository;
            _eventRepository = eventRepository;
            _context = context;
        }

        [HttpPost("registerUser")]
        public async Task<IActionResult> RegisterUser([FromBody] RegisterUserDto userDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var user = userDto.ToUserFromRegisterDto();
            try
            {
                var userResult = await _userManager.CreateAsync(user, userDto.Password!);
                if (userResult.Succeeded)
                {
                    var roleResult = await _userManager.AddToRoleAsync(user, "User");
                    if (roleResult.Succeeded)
                        return Ok("User created");
                    else
                        return StatusCode(500, roleResult.Errors);
                }
                else
                    return StatusCode(500, userResult.Errors);
            }
            catch (Exception e)
            {
                return StatusCode(500, e.Message);
            }
        }


        [HttpPost("registerManager")]
        public async Task<IActionResult> RegisterManager([FromForm] RegisterManagerDto registerDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);


                var newPlace = new Place
                {
                    Name = registerDto.PlaceName,
                    Description = registerDto.Description,
                    Address = registerDto.Address,
                    Type = registerDto.Type,
                    OpeningTime = registerDto.OpeningTime,
                    ClosingTime = registerDto.ClosingTime,
                    InstagramURL = registerDto.InstagramURL,
                    PhoneNumber = registerDto.PhoneNumber,
                };

                var place = await _placeRepository.AddPlaceAsync(newPlace);


                var images = registerDto.Images!.Append(registerDto.Logo);
                foreach (var image in images)
                {
                    var extension = Path.GetExtension(image!.FileName).ToLowerInvariant();
                    if (string.IsNullOrEmpty(extension) ||
                        (extension != ".png" && extension != ".jpg" && extension != ".jpeg"))
                    {
                        return BadRequest("Invalid file type");
                    }
                    if (image.Length > 10000000)
                    {
                        return BadRequest("Image is too large");
                    }

                    var fileNameToSave = _cloudService.GetFileNameToSave(image.FileName);
                    var fileId = await _cloudService.UploadImageAsync(image, fileNameToSave);
                    var isLogo = image == images.Last() ? true : false;
                    var newImage = new Image
                    {
                        ImageId = fileId,
                        Url = $"https://drive.google.com/thumbnail?id={fileId}&sz=w1000",
                        SavedName = fileNameToSave,
                        PlaceId = place.Id,
                        Place = place,
                        IsLogo = isLogo
                    };
                    var tmpImage = await _imageRepository.AddImageAsync(newImage);
                    await _placeRepository.UpdatePlaceImagesAsync(place.Id, tmpImage);
                }

                var user = new User
                {
                    UserName = registerDto.UserName,
                    Email = registerDto.Email,
                    Name = registerDto.ManagerName,
                    LastName = registerDto.ManagerLastName,
                    PlaceId = place.Id,
                    Place = place,
                };

                var userResult = await _userManager.CreateAsync(user, registerDto.Password!);
                if (userResult.Succeeded)
                {
                    var roleResult = await _userManager.AddToRoleAsync(user, "Manager");
                    if (roleResult.Succeeded)
                    {
                        var manager = await _userManager.FindByNameAsync(user.UserName!);
                        await _placeRepository.UpdatePlaceManagerAsync(place.Id, manager!);
                        return Ok("Manager created");
                    }
                    else
                        return StatusCode(500, roleResult.Errors);
                }
                else
                    return StatusCode(500, userResult.Errors);
            }
            catch (Exception e)
            {
                return StatusCode(500, e.Message);
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> LogIn([FromBody] LogInDto logInDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var user = await _userManager.Users
                        .Include(u => u.Image)
                        .Include(u => u.RefreshToken)
                        .FirstOrDefaultAsync(u => string.Equals(u.UserName, logInDto.UserName));

            if (user == null) return Unauthorized("Invalid Username");

            var result = await _signInManager.CheckPasswordSignInAsync(user, logInDto.Password!, false);

            if (!result.Succeeded) return Unauthorized("Invalid username or password");

            var roles = await _userManager.GetRolesAsync(user);
            if (roles.Contains("Manager") && !await _placeRepository.IsApprovedAsync(user.PlaceId))
                    return Unauthorized("Your accont is not approved yet"); 

            var token = _tokenService.CreateToken(user, roles[0]);

            var refreshToken = _tokenService.CreateRefreshToken();
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                Expires = refreshToken.Expires,
            };
            Response.Cookies.Append("token", refreshToken.Token!, cookieOptions);
            await _refreshTokenRepository.AddRefreshTokenAsync(user, refreshToken);

            return Ok(user.ToLogingResponseDto(token, roles));
        }

        [HttpGet("refresh")]
        public async Task<IActionResult> Refresh()
        {
            var refreshToken = Request.Cookies["token"];

            var user = await _userManager.Users
                        .Include(u => u.RefreshToken)
                        .Include(u => u.Image)
                        .FirstOrDefaultAsync(u => u.RefreshToken != null
                                    && u.RefreshToken.Token == refreshToken);

            if (user == null) return Unauthorized("Invalid user");

            else if (user.RefreshToken!.Expires < DateTime.Now)
                return Unauthorized("Token expired");

            var roles = await _userManager.GetRolesAsync(user);
            var newToken = _tokenService.CreateToken(user, roles[0]);

            var newRefreshToken = _tokenService.CreateRefreshToken();
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                Expires = newRefreshToken.Expires,
            };
            Response.Cookies.Append("token", newRefreshToken.Token!, cookieOptions);
            await _refreshTokenRepository.AddRefreshTokenAsync(user, newRefreshToken);

            return Ok(user.ToLogingResponseDto(newToken, roles));
        }

        [HttpDelete("logout")]
        public async Task<IActionResult> Logout()
        {
            var refreshToken = Request.Cookies["token"];
            if (refreshToken == null)
                return NoContent();

            var user = await _userManager.Users
                        .Include(u => u.RefreshToken)
                        .FirstOrDefaultAsync(u => u.RefreshToken != null
                                    && u.RefreshToken.Token == refreshToken);

            if (user != null)
            {
                await _refreshTokenRepository.DeleteRefreshTokenAsync(user.RefreshToken!);
                user.RefreshToken = null;
            }

            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
            };
            Response.Cookies.Delete("token", cookieOptions);
            return NoContent();
        }

        [HttpGet("{userName}")]
        public async Task<IActionResult> GetByUserName(string userName)
        {
            var user = await _userManager.Users
                        .Include(u => u.Image)
                        .FirstOrDefaultAsync(u => string.Equals(u.UserName, userName));
            if (user == null) return NotFound();
            return Ok(user.ToUserDto());
        }

        [HttpGet("search/{searchInput}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> SearchByUserName(string searchInput)
        {
            var userName = User.GetUserName();
            var user = await _userManager.Users
                            .Include(u => u.Image)
                            .Include(u => u.Friends)
                            .FirstOrDefaultAsync(u => u.UserName == userName);

            var usersAndAdmins = await _userManager.Users
                        .Include(u => u.Image)
                        .Where(u => u.UserName!.Contains(searchInput)
                                       && !user!.Friends.Contains(u)
                                       && u.UserName != user.UserName
                                       && u.Place == null)
                        .ToListAsync();

            List<User> users = [];
            foreach (var userOrAdmin in usersAndAdmins)
            {
                var roles = await _userManager.GetRolesAsync(userOrAdmin);
                if(roles.Contains("User"))
                {
                    users.Add(userOrAdmin);
                }
            }
                        
            return Ok(users.Select(u => u.ToSearchResponseDto()));
        }

        [HttpGet]
        public async Task<IActionResult> GetAllUsers()
        {
            var usersAndAdmins = await _userManager.Users
                        .Include(u => u.Place)
                        .Include(u => u.Image)
                        .Where(u => u.Place == null)
                        .ToListAsync();

            List<User> users = [];
            foreach (var userOrAdmin in usersAndAdmins)
            {
                var roles = await _userManager.GetRolesAsync(userOrAdmin);
                if (roles.Contains("User"))
                {
                    users.Add(userOrAdmin);
                }
            }

            return Ok(users.Select(u => u.ToUserDto()));
        }



        [HttpPut]
        [Authorize(Roles = "User, Manager, Admin")]
        public async Task<IActionResult> Update([FromBody] UpdateUserRequestDto userDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userName = User.GetUserName();
            var user = await _userManager.Users
                            .Include(u => u.Image)
                            .FirstOrDefaultAsync(u => u.UserName == userName);

            user!.UserName = userDto.UserName;
            user.NormalizedUserName = userDto.UserName!.ToUpper();
            user.Email = userDto.Email;
            user.NormalizedEmail = userDto.Email!.ToUpper();
            user.Name = userDto.Name!;
            user.LastName = userDto.LastName!;

            var result = await _userManager.UpdateAsync(user);
            if (!result.Succeeded) return StatusCode(500, result.Errors);

            var roles = await _userManager.GetRolesAsync(user);
            var token = _tokenService.CreateToken(user, roles[0]);

            var refreshToken = _tokenService.CreateRefreshToken();
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                Expires = refreshToken.Expires,
            };
            Response.Cookies.Append("token", refreshToken.Token!, cookieOptions);
            await _refreshTokenRepository.AddRefreshTokenAsync(user, refreshToken);

            return Ok(user.ToLogingResponseDto(token, roles));
        }

        [HttpDelete("{userName}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteUser([FromRoute] string userName)
        {
            var user = await _userManager.Users
                        .Where(u => string.Equals(u.UserName, userName))
                        .Include(u => u.Image)
                        .Include(u => u.Comments)
                        .Include(u => u.Events)
                        .Include(u=> u.RatedPlaces)
                        .ThenInclude(u => u.Place)
                        .Include(u=> u.FavoritePlaces)
                        .ThenInclude(u => u.Place)
                        .Include(u => u.Notifications)
                        .Include(u => u.Friends)
                        .ThenInclude(f => f.Friends)
                        .FirstOrDefaultAsync();

            if (user == null) return NotFound();

            var notifications = await _context.Notifications
                        .Include(n=>n.CreatedBy)
                        .Where(u => u.CreatedBy!.Id == user!.Id)
                        .ToListAsync();

            foreach (User friend in user.Friends)
            {
                friend.Friends.Remove(user);
                await _userManager.UpdateAsync(friend);
            }

            var temp = new List<Notification>();
            foreach(var notification in notifications)
                temp.Add(notification);

            var comments = new List<Comment>();
            foreach(var comment in user.Comments)
                comments.Add(comment);

            var eventUsers = new List<EventUser>();
            foreach(var eventUser in user.Events)
                eventUsers.Add(eventUser);

            var placeUsers = new List<PlaceUser>();
            foreach(var placeUser in user.RatedPlaces)
                placeUsers.Add(placeUser);

            var favoritePlaceUsers = new List<FavoritePlaceUser>();
            foreach(var favoritePlaceUser in user.FavoritePlaces)
                favoritePlaceUsers.Add(favoritePlaceUser);

            var notificationUsers = new List<NotificationUser>();
            foreach(var notificationUser in user.Notifications)
                notificationUsers.Add(notificationUser);

            foreach (Comment comment in comments)
                await _commentRepository.DeleteCommentAsync(comment.Id, userName);
            
            foreach(EventUser eventUser in eventUsers)
                await _eventRepository.DeleteInterestedUser(eventUser.EventId, user!);

            foreach(PlaceUser placeUser in placeUsers)
            {
                _context.PlaceUsers.Remove(placeUser!);
                //_context.Places.Update(placeUser.Place!);
                await _context.SaveChangesAsync();
            }

             foreach(FavoritePlaceUser favoritePlaceUser in favoritePlaceUsers)
            {
                _context.FavoritePlaceUsers.Remove(favoritePlaceUser!);
                //_context.Places.Update(placeUser.Place!);
                await _context.SaveChangesAsync();
            }

            foreach(Notification notification in temp)
            {
                _context.Notifications.Remove(notification!);
                //_context.Places.Update(placeUser.Place!);
                await _context.SaveChangesAsync();
            }

             foreach(NotificationUser notificationUser in notificationUsers)
            {
                _context.UserNotifications.Remove(notificationUser!);

                //_context.Notifications.Update(notificationUser.Notification!);
                await _context.SaveChangesAsync();
            }

            if (user.Image != null && user.Image.ImageId != null)
            {
                _cloudService.DeleteImageAsync(user.Image.ImageId);
                await _imageRepository.DeleteImageAsync(user.Image.Id);
            }

            user.Friends = new List<User>();
            await _userManager.DeleteAsync(user);

            return NoContent();
        }

        [HttpPut("addFriend/{friendUserName}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> AddFriend([FromRoute] string friendUserName)
        {
            var userName = User.GetUserName();
            var user = await _userManager.Users
                            .Include(u => u.Friends)
                            .FirstOrDefaultAsync(u => u.UserName == userName);
            var friend = await _userManager.Users
                            .Include(u => u.Image)
                            .Include(u => u.Friends)
                            .FirstOrDefaultAsync(u => u.UserName == friendUserName);

            if (friend == null) return NotFound();
            if (user!.Id == friend.Id) return BadRequest();

            if (user.Friends.Contains(friend)) return BadRequest("Users are already friends");

            user.Friends.Add(friend);
            friend.Friends.Add(user);

            await _userManager.UpdateAsync(user);
            await _userManager.UpdateAsync(friend);

            return Ok(friend.ToUserDto());
        }

        [HttpPut("removeFriend/{friendUserName}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> RemoveFriend([FromRoute] string friendUserName)
        {
            var userName = User.GetUserName();
            var user = await _userManager.Users
                            .Include(u => u.Friends)
                            .FirstOrDefaultAsync(u => u.UserName == userName);
            var friend = await _userManager.Users
                            .Include(u => u.Friends)
                            .FirstOrDefaultAsync(u => u.UserName == friendUserName);

            if (friend == null) return NotFound();

            user!.Friends.Remove(friend);
            friend.Friends.Remove(user);

            await _userManager.UpdateAsync(user);
            await _userManager.UpdateAsync(friend);

            return Ok("Friend removed");
        }

        [HttpGet("friend")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> GetFriends()
        {
            var userName = User.GetUserName();
            var user = await _userManager.Users
                            .Include(u => u.Friends)
                            .ThenInclude(f => f.Image)
                            .FirstOrDefaultAsync(u => u.UserName == userName);
            return Ok(user!.Friends.Select(f => f.ToSearchResponseDto()));
        }

        [HttpGet("searchFriends/{searchInput}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> SearchByFriendUserName(string searchInput)
        {
            var userName = User.GetUserName();
            var user = await _userManager.Users
                            .Include(u => u.Friends)
                            .FirstOrDefaultAsync(u => u.UserName == userName);

            var usersAndAdmins = await _userManager.Users
                        .Include(u => u.Image)
                        .Where(u => u.UserName!.Contains(searchInput)
                                       && user!.Friends.Contains(u)
                                       && u.Place == null)
                        .ToListAsync();

            List<User> users = [];
            foreach (var userOrAdmin in usersAndAdmins)
            {
                var roles = await _userManager.GetRolesAsync(userOrAdmin);
                if(roles.Contains("User"))
                {
                    users.Add(userOrAdmin);
                }
            }
                        
            return Ok(users.Select(u => u.ToSearchResponseDto()));
        }

        [HttpGet("friend/{friendUserName}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> GetFriendByUserName([FromRoute] string friendUserName)
        {
            var userName = User.GetUserName();
            var user = await _userManager.Users
                            .Include(u => u.Friends.Where(f => f.UserName == friendUserName))
                            .ThenInclude(f => f.Image)
                            .FirstOrDefaultAsync(u => u.UserName == userName);
            if (user!.Friends.Count == 0) return NotFound();
            return Ok(user.Friends[0].ToUserDto());
        }

        [HttpPost("sendEmail/{placeId}/{approved}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> SendManagerEmail([FromRoute] int placeId, [FromRoute] bool approved)
        {
            try
            {
                var place = await _placeRepository.GetPlaceByIdAsync(placeId);
                var manager = await _userManager.FindByIdAsync(place!.Manager!.Id);
                if (manager == null) return NotFound();

                SendEmailDto requestDto = new SendEmailDto
                {
                    To = manager.Email!,
                    Subject = $"{manager.Name} your account is {(approved ? "approved" : "declined")}",
                    Body = GetHtmlBody(manager.Name, approved)
                };
                await _emailService.SendEmailAsync(requestDto);
                return Ok("Email sent successfully");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("isInterested/{eventId}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> IsInterested(int eventId)
        {
            var userName = User.GetUserName();
            var user = await _userManager.Users
                                .Include(u => u.Events)
                                .FirstOrDefaultAsync(u => u.UserName == userName);


            return Ok(user!.Events.Any(e => e.EventId == eventId));
        }

        [HttpGet("isFavoritePlace/{placeId}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> IsFavoritePlace(int placeId)
        {
            var userName = User.GetUserName();
            var user = await _userManager.Users
                                .Include(u => u.FavoritePlaces)
                                .FirstOrDefaultAsync(u => u.UserName == userName);


            return Ok(user!.FavoritePlaces.Any(e => e.PlaceId == placeId));
        }

        [HttpGet("isInterested1/{eventId}/{userName}")]
        public async Task<IActionResult> IsInterested1(int eventId, string userName)
        {
            var user = await _userManager.Users
                                .Include(u => u.Events)
                                .FirstOrDefaultAsync(u => u.UserName == userName);


            return Ok(user!.Events.Any(e => e.EventId == eventId));
        }

        private string GetHtmlBody(string name, bool approved)
        {
            string response = "<div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;background-color: #f8f8f8;padding: 20px;margin: 0;\">";
            response += "<div style=\"max-width: 600px;margin: 0 auto;background-color: #ffffff;padding: 40px;border-radius: 10px;box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);\">";
            response += $"<h2 style=\"color: #333333;margin-bottom: 20px;font-size: 30px;\">Your Account is {(approved ? "Approved!" : "Declined")}</h2>";
            response += $"<p style=\"color: #666666;margin-bottom: 20px;line-height: 1.6;font-size: 16px;\">Dear {name},</p>";
            if (approved)
            {
                response += "<p style=\"color: #666666;margin-bottom: 20px;line-height: 1.6;font-size: 16px;\">We are excited to inform you that your account has been approved and is now ready to use.</p>";
                response += "<p style=\"color: #666666;margin-bottom: 20px;line-height: 1.6;font-size: 16px;\">You can now access all the features and services available on our platform.</p>";
                response += "<a href=\"http://localhost:5173/logIn\" style=\"background-color: #4caf50;color: #ffffff;padding: 14px 24px;text-decoration: none;border-radius: 5px;display: inline-block;font-size: 16px;\">Login to Your Account</a>";
            }
            response += "<p style=\"color: #666666;margin-bottom: 20px;line-height: 1.6;font-size: 16px;\">If you have any questions or need further assistance, please feel free to contact our support team.</p>";
            response += "<p style=\"color: #666666;margin-bottom: 20px;line-height: 1.6;font-size: 16px;\">Thank you for choosing our service!</p>";
            response += "<div style=\"margin-top: 40px;color: #888888;font-size: 14px;border-top: 1px solid #dddddd;padding-top: 20px;\">";
            response += "</div>";
            response += "<p style=\"color: #666666;margin-bottom: 20px;line-height: 1.6;font-size: 16px;\">Best regards,<br>GradNocu";
            response += "</div>";
            return response;
        }
    }
}