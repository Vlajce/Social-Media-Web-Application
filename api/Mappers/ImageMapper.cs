using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Image;
using api.Models;

namespace api.Mappers
{
    public static class ImageMapper
    {
        public static GetImageDto ToImageDto(this Image imageModel)
        {
            return new GetImageDto
            {
                Id = imageModel.Id,
                ImageId = imageModel.ImageId,
                Url = imageModel.Url,
                SavedName = imageModel.SavedName,
                IsLogo = imageModel.IsLogo
            };
        }
    }
}