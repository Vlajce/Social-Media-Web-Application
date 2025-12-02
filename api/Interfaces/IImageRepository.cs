using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Models;

namespace api.Interfaces
{
    public interface IImageRepository
    {
        Task<List<Image>> GetAllImagesByPlaceIdAsync(int placeId);
        Task<Image?> GetImageByIdAsync(int imageId);
        Task<Image> AddImageAsync(Image newImage);
        Task<Image?> DeleteImageAsync(int imageId);
        Task<Image?> GetPlaceLogo(int placeId);
        
    }
}