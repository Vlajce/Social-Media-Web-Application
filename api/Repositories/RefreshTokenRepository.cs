using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using api.Dtos.Place;
using api.Interfaces;
using api.Models;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.VisualBasic;

namespace api.Repositories
{
    public class RefreshTokenRepository : IRefreshTokenRepository
    {
        private readonly ApplicationDBContext _context;
        private readonly UserManager<User> _userManager;
        public RefreshTokenRepository(ApplicationDBContext context,
                            UserManager<User> userManager)
        {
            _context = context;
            _userManager = userManager;
        }
        public async Task<RefreshToken> AddRefreshTokenAsync(User user, RefreshToken refreshToken)
        {
            if(user.RefreshToken != null)
            {
                _context.RefreshTokens.Remove(user.RefreshToken);
            }
            await _context.RefreshTokens.AddAsync(refreshToken);
            await _context.SaveChangesAsync();
            user.RefreshToken = refreshToken;
            user.RefreshTokenId = refreshToken.Id;
            await _userManager.UpdateAsync(user);
            return refreshToken;
        }

        public async Task<RefreshToken> DeleteRefreshTokenAsync(RefreshToken refreshToken)
        {
            _context.RefreshTokens.Remove(refreshToken);
            await _context.SaveChangesAsync();
            return refreshToken;
        }
    }
}