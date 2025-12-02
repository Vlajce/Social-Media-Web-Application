using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Comment;
using api.Models;

namespace api.Interfaces
{
    public interface ICommentRepository
    {
        Task<List<Comment>> GetAllCommentsAsync();
        Task<List<Comment>> GetCommentByPlaceIdAsync(int placeId);
        Task<Comment?> GetCommentByIdAsync(int commentId);
        Task<Comment?> AddCommentAsync(Comment comment);
        Task<Comment?> UpdateCommentAsync(int commentId, UpdateCommentRequestDto updateDto, string userName);
        Task<Comment?> DeleteCommentAsync(int commentId, string userName);
    }
}