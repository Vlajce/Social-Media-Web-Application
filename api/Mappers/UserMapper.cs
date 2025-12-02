using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.User;
using api.Models;

namespace api.Mappers
{
    public static class UserMapper
    {
        public static GetUserDto ToUserDto(this User user)
        {
            if(user.Place == null)
            {
                return new GetUserDto
                {
                    UserName = user.UserName,
                    ImageUrl = user.Image == null ? null : user.Image.Url
                };
            }
            else
            {
                 return new GetUserDto
                {
                    UserName = user.UserName,
                    ImageUrl = user.Place.Images == null ? null : user.Place.Images
                                                            .Where(i => i.IsLogo)
                                                            .Select(i => i.Url)
                                                            .FirstOrDefault(),
                };
            }
        }
        public static SearchResponseDto ToSearchResponseDto(this User user)
        {
            return new SearchResponseDto
            {
                Id = user.Id,
                UserName = user.UserName,
                Name = user.Name,
                LastName = user.LastName,
                ImageUrl = user.Image == null ? null : user.Image.Url
            };
        }

        public static LogInResponseDto ToLogingResponseDto(this User user, string token, IList<string>? roles)
        {
            return new LogInResponseDto
            {
                Id = user.Id,
                UserName = user.UserName,
                Name = user.Name,
                LastName = user.LastName,
                Email = user.Email,
                Image = user.Image == null ? null : user.Image.ToImageDto(),
                PlaceId = user.PlaceId,
                AccessToken = token,
                Roles = roles
            };
        }
        public static User ToUserFromRegisterDto(this RegisterUserDto registerDto)
        {
            return new User
            {
                UserName = registerDto.UserName,
                Name = registerDto.Name!,
                LastName = registerDto.LastName!,
                Email = registerDto.Email,
            };
        }
    }
}