using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using api.Models;

namespace api.Interfaces
{
    public interface ITokenService
    {
        public string CreateToken(User user, string role);
        public RefreshToken CreateRefreshToken();
        public ClaimsPrincipal GetTokenPrincipal(string token);
    }
}