using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Place;
using api.Models;

namespace api.Interfaces
{
    public interface IPlaceRepository
    {
        Task<List<Place>> GetAllPlacesAsync(string? searchInput);
        Task<Place?> GetPlaceByIdAsync(int placeId);
        Task<Place> AddPlaceAsync(Place newPlace);
        Task<Place?> UpdatePlaceManagerAsync(int placeId, User manager);
        Task<Place?> UpdatePlaceImagesAsync(int placeId, Image image);
        Task<Place?> UpdatePlaceAsync(int? placeId, UpdatePlaceRequestDto placeDto);
        Task<Place?> DeletePlaceAsync(int placeId);
        Task<Place?> AddGradeAsync(int placeId, int grade, User user);
        Task<bool> PlaceExists(int placeId);
        Task<double?> GetMyGrade(string userId, int placeId);
        Task<Place?> ApprovePlaceAsync(int placeId);
        Task<bool> IsApprovedAsync(int? placeId);
        Task<Place?> AddFavoriteUser(int placeId, User user);
        Task<Place?> DeleteFavoriteUser(int placeId, User user);

    }
}