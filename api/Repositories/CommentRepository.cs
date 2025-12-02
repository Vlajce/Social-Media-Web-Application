using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using api.Dtos.Comment;
using api.Interfaces;
using api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace api.Repositories
{
    public class CommentRepository : ICommentRepository
    {
        private readonly ApplicationDBContext _context;
        private readonly UserManager<User> _userManager;
        public CommentRepository(ApplicationDBContext context, UserManager<User> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        public async Task<List<Comment>> GetAllCommentsAsync()
        {
            return await _context.Comments
                                    .Include(c => c.User)
                                    .ThenInclude(u => u!.Image)                                  
                                    .ToListAsync();
        }

        public async Task<List<Comment>> GetCommentByPlaceIdAsync(int placeId)
        {
            return await _context.Comments
                                .Include(c => c.User)
                                .ThenInclude(u => u!.Image)   
                                .Where(p => p.PlaceId == placeId)                     
                                .ToListAsync();
        }
        public async Task<Comment?> GetCommentByIdAsync(int commentId)
        {
            return await _context.Comments
                                .Include(c => c.User)
                                .ThenInclude(u => u!.Image)   
                                .FirstOrDefaultAsync(p => p.Id == commentId);
        }

        public async Task<Comment?> AddCommentAsync(Comment comment)
        {
            var user = await _userManager.Users
                        .Include(u => u.Comments)
                        .FirstOrDefaultAsync(u => string.Equals(u.UserName, comment.CreatedBy));
            comment.User = user;
            user!.Comments.Add(comment);

            var place = await _context.Places
                        .Include(p => p.Comments)
                        .FirstOrDefaultAsync(p => p.Id == comment.PlaceId);
            comment.Place = place;
            place!.Comments.Add(comment);
            _context.Places.Update(place);
    
            await _context.Comments.AddAsync(comment);
            await _context.SaveChangesAsync();

            return await GetCommentByIdAsync(comment.Id);              
        }

        public async Task<Comment?> UpdateCommentAsync(int commentId, UpdateCommentRequestDto updateDto, string userName)
        {
            var comment = await _context.Comments
                                    .Include(c => c.User)
                                    .ThenInclude(u => u!.Image)
                                    .FirstOrDefaultAsync(p => p.Id == commentId);
            if(comment == null || userName != comment.CreatedBy)
                return null;

            comment.Title = updateDto.Title;
            comment.Content = updateDto.Content;

            _context.Comments.Update(comment);
            await _context.SaveChangesAsync();

            return comment;
        }
        public async Task<Comment?> DeleteCommentAsync(int commentId, string userName)
        {
            var comment = await _context.Comments
                            .Include(c => c.User)
                            .ThenInclude(u => u!.Image)
                            .FirstOrDefaultAsync(p => p.Id == commentId);
            if(comment == null || userName != comment.CreatedBy)
                return null;
                
            _context.Comments.Remove(comment);
            await  _context.SaveChangesAsync();

            return comment;
        }
    }
}