using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using api.Interfaces;
using api.Models;
using Microsoft.EntityFrameworkCore;

namespace api.Repositories
{
    public class ImageRepository : IImageRepository
    {
        private readonly ApplicationDBContext _context;
        public ImageRepository(ApplicationDBContext context)
        {
            _context = context;
        }
        public async Task<List<Image>> GetAllImagesByPlaceIdAsync(int placeId)
        {
            return await _context.Images.Where(i => i.PlaceId == placeId).ToListAsync();
        }

        public async Task<Image?> GetImageByIdAsync(int imageId)
        {
            return await _context.Images
                        .Include(i => i.User)
                        .FirstOrDefaultAsync(i => i.Id == imageId);
        }

        public async Task<Image> AddImageAsync(Image newImage)
        {
            await _context.Images.AddAsync(newImage);
            await _context.SaveChangesAsync();
            return newImage;
        }

        public async Task<Image?> DeleteImageAsync(int imageId)
        {
            var image = await _context.Images.FindAsync(imageId);

            if(image == null)
                return null;

            _context.Images.Remove(image);
            await _context.SaveChangesAsync();
            return image;
        }

        public async Task<Image?> GetPlaceLogo(int placeId)
        {
           return await _context.Images
                            .FirstOrDefaultAsync(i => i.PlaceId == placeId
                                                && i.IsLogo);
        }
    }
}