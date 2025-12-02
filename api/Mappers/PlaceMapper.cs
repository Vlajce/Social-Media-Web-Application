using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Place;
using api.Dtos.User;
using api.Models;

namespace api.Mappers
{
    public static class PlaceMapper
    {
        public static Place ToPlaceFromUpdateDTO(this UpdatePlaceRequestDto placeDto)
        {
            return new Place
            {
                Name = placeDto.Name,
                Address = placeDto.Address,
                Description = placeDto.Description,
                Type = placeDto.Type,
                OpeningTime = placeDto.OpeningTime,
                ClosingTime = placeDto.ClosingTime,
                InstagramURL = placeDto.InstagramURL,
                PhoneNumber = placeDto.PhoneNumber,
            };
        }
        public static GetPlaceDto ToPlaceDto(this Place place)
        {
            return new GetPlaceDto
            {
                Id = place.Id,
                Name = place.Name,
                Description = place.Description,
                ClosingTime = place.ClosingTime,
                OpeningTime = place.OpeningTime,
                Type = place.Type,
                Address = place.Address,
                PhoneNumber = place.PhoneNumber,
                InstagramURL = place.InstagramURL,
                AverageRating = place.AverageRating,
                Email = place.Manager!.Email,
                Approved = place.Approved,
                Images = place.Images.Select(i => i.ToImageDto()).ToList(),
                FavoriteUsers = place.FavoriteUsers.Select(i => i.User!.ToUserDto()).ToList(),
            };
        }

        public static GetPlaceShortDto ToPlaceShortDto(this Place place)
        {
            return new GetPlaceShortDto
            {
                Id = place.Id,
                Name = place.Name,
                LogoUrl = place.Images == null ? null : place.Images
                                                            .Where(i => i.IsLogo)
                                                            .Select(i => i.Url)
                                                            .FirstOrDefault(),
            };
        }
    }
}