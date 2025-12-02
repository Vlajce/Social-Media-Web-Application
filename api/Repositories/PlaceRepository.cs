using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using api.Dtos.Place;
using api.Interfaces;
using api.Models;
using api.Services;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.VisualBasic;

namespace api.Repositories
{
    public class PlaceRepository : IPlaceRepository
    {
        private readonly ApplicationDBContext _context;
        private readonly UserManager<User> _userManager;
        private readonly ICloudService _cloudService;
        private readonly IImageRepository _imageRepository;
        private readonly ICommentRepository _commentRepository;
        public PlaceRepository(ApplicationDBContext context,
                            UserManager<User> userManager,
                            ICloudService cloudService,
                            IImageRepository imageRepository,
                            ICommentRepository commentRepository)
        {
            _context = context;
            _userManager = userManager;
            _cloudService = cloudService;
            _imageRepository = imageRepository;
            _commentRepository = commentRepository;
        }

        public async Task<Place> AddPlaceAsync(Place newPlace)
        {
            await _context.Places.AddAsync(newPlace);
            await _context.SaveChangesAsync();
            return newPlace;
        }

        public async Task<Place?> UpdatePlaceManagerAsync(int placeId, User manager)
        {
            var place = await _context.Places.FindAsync(placeId);
            if (place != null)
            {
                place.Manager = manager;
                _context.Places.Update(place);
                await _context.SaveChangesAsync();
            }
            return place;
        }

        public async Task<Place?> UpdatePlaceImagesAsync(int placeId, Image image)
        {
            var place = await _context.Places.FindAsync(placeId);
            if (place != null)
            {
                place.Images.Add(image);
                _context.Places.Update(place);
                await _context.SaveChangesAsync();
            }
            return place;
        }

        public async Task<List<Place>> GetAllPlacesAsync(string? searchInput)
        {
            var places = _context.Places
                        .Include(p => p.Events)
                        .Include(p => p.Comments)
                        .Include(p => p.Images)
                        .Include(p => p.Users)
                        .Include(p => p.Manager)
                        .AsQueryable();
            

            if(searchInput != null)
                places = places.Where(p => p.Name!.StartsWith(searchInput));

            
            places = places.OrderByDescending(s => s.AverageRating);
            return await places.ToListAsync();
        }

        public async Task<Place?> GetPlaceByIdAsync(int placeId)
        {
            return await _context.Places
                        .Include(p => p.Events)
                        .Include(p => p.Manager)
                        .Include(p => p.Comments)
                        .Include(p => p.Images)
                        .Include(p => p.FavoriteUsers)
                        .ThenInclude(p => p.User)
                        .FirstOrDefaultAsync(x => x.Id == placeId);
        }

        public async Task<Place?> UpdatePlaceAsync(int? placeId, UpdatePlaceRequestDto placeDto)
        {
            var place = await _context.Places.FirstOrDefaultAsync(x => x.Id == placeId);

            if (place == null)
                return null;

            place.Name = placeDto.Name;
            place.Address = placeDto.Address;
            place.Description = placeDto.Description;
            place.Type = placeDto.Type;
            place.OpeningTime = placeDto.OpeningTime;
            place.ClosingTime = placeDto.ClosingTime;
            place.InstagramURL = placeDto.InstagramURL;
            place.PhoneNumber = placeDto.PhoneNumber;

            _context.Places.Update(place);
            await _context.SaveChangesAsync();

            return place;
        }
        public async Task<bool> PlaceExists(int placeId)
        {
            return await _context.Places.AnyAsync(x => x.Id == placeId);
        }
        public async Task<Place?> DeletePlaceAsync(int placeId)
        {
            var place = await _context.Places
                        .Include(p => p.Images)
                        .Include(p => p.Events)
                        .Include(p => p.Comments)
                        .Include(p => p.FavoriteUsers)
                        .Include(p => p.Users)
                        .Include(p => p.Manager)
                        .ThenInclude(m => m!.Image)
                        .Where(p => p.Id == placeId)
                        .FirstOrDefaultAsync();

            if (place == null)
                return null;

            var notifications = await _context.Notifications
            .Include(n=>n.CreatedBy)
            .Where(u => u.CreatedBy!.Id == place.Manager!.Id)
            .ToListAsync();

            var temp = new List<Notification>();
            foreach(var notification in notifications)
                temp.Add(notification);

            var comments = new List<Comment>();
            foreach(var comment in place.Comments)
                comments.Add(comment);

            var placeUsers = new List<PlaceUser>();
            foreach(var placeUser in place.Users)
                placeUsers.Add(placeUser);

            var favoritePlaceUsers = new List<FavoritePlaceUser>();
            foreach(var favoritePlaceUser in place.FavoriteUsers)
                favoritePlaceUsers.Add(favoritePlaceUser);

            foreach (var comment in comments)
                await _commentRepository.DeleteCommentAsync(comment.Id, comment.CreatedBy!);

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

            var images = new List<Image>();
            foreach(var image in place.Images)
                images.Add(image);

            if(images != null)
            {
                foreach (var image in images)
                {
                    _cloudService.DeleteImageAsync(image.ImageId!);
                    await _imageRepository.DeleteImageAsync(image.Id!);
                }
            }
            if(place.Manager!.Image != null)
            {
                _cloudService.DeleteImageAsync(place.Manager!.Image!.ImageId!);
                await _imageRepository.DeleteImageAsync(place.Manager!.Image!.Id);
            }

            _context.Places.Remove(place);
            await _context.SaveChangesAsync();
            return place;
        }
        public async Task<Place?> AddGradeAsync(int placeId, int grade, User user)
        {
            var place = await _context.Places.FindAsync(placeId);
            if (place == null)
                return null;

            var placeUser = await _context.PlaceUsers
                            .FirstOrDefaultAsync(x => x.UserId == user.Id
                                                && x.PlaceId == place.Id);
            if (placeUser == null)
            {
                var newPlaceUser = new PlaceUser
                {
                    UserId = user.Id,
                    User = user,
                    Place = place,
                    PlaceId = place.Id,
                    Grade = grade
                };
                await _context.PlaceUsers.AddAsync(newPlaceUser);
                user.RatedPlaces.Add(newPlaceUser);
                place.Users.Add(newPlaceUser);

                //_context.Places.Update(place);
                await _userManager.UpdateAsync(user);
            }
            else
            {
                placeUser!.Grade = grade;
                _context.PlaceUsers.Update(placeUser!);
            }

            var grades = await _context.PlaceUsers.Where(g => g.PlaceId == placeId).ToListAsync();

            var avgRating = grades.Average(g => g.Grade);
            place!.AverageRating = Math.Round(avgRating, 2);
            _context.Update(place);

            await _context.SaveChangesAsync();
            return place;
        }
        public async Task<double?> GetMyGrade(string userId, int placeId)
        {
            var grade = await _context.PlaceUsers.Where(g => g.UserId == userId && g.PlaceId == placeId).FirstOrDefaultAsync();
            if (grade == null) return null;
            return grade.Grade;
        }
    
        public async Task<Place?> ApprovePlaceAsync(int placeId)
        {
            var place = await _context.Places.FindAsync(placeId);

            if (place == null)
                return null;

            place.Approved = true;
            _context.Update(place);
            await _context.SaveChangesAsync();

            return place;
        }

        public async Task<bool> IsApprovedAsync(int? placeId)
        {
            return (await _context.Places.FindAsync(placeId))!.Approved;
        }
        public async Task<Place?> AddFavoriteUser(int placeId, User user)
        {
            var place = await _context.Places.FindAsync(placeId);
            if(place == null)
                return null;
            var newFavoritePlaceUser = new FavoritePlaceUser
            {
                UserId = user.Id,
                User = user,
                Place = place,
                PlaceId = place.Id
            };
            await _context.FavoritePlaceUsers.AddAsync(newFavoritePlaceUser);
            user.FavoritePlaces.Add(newFavoritePlaceUser);
            place.FavoriteUsers.Add(newFavoritePlaceUser);

            _context.Places.Update(place);
            await _userManager.UpdateAsync(user);

            await _context.SaveChangesAsync();
            return place;
        }

        public async Task<Place?> DeleteFavoriteUser(int placeId, User user)
        {
            var place = await _context.Places.FindAsync(placeId);
            if(place == null)
                return null;
            
            var favoritePlaceUser = await _context.FavoritePlaceUsers
                                .FirstOrDefaultAsync(x => x.UserId == user.Id 
                                                    && x.PlaceId == place.Id);

            _context.FavoritePlaceUsers.Remove(favoritePlaceUser!);

            _context.Places.Update(place);

            await _context.SaveChangesAsync();
            return place;
        }
    }
}