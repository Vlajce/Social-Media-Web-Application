using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace api.Data
{
    public class ApplicationDBContext : IdentityDbContext<User>
    {
        public ApplicationDBContext(DbContextOptions options)
        : base(options)
        {

        }
        public DbSet<Place> Places { get; set; }
        public DbSet<Event> Events { get; set; }
        public DbSet<Image> Images { get; set; }
        public DbSet<Comment> Comments { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<NotificationUser> UserNotifications { get; set; }
        public DbSet<EventUser> EventUsers { get; set; }
        public DbSet<PlaceUser> PlaceUsers { get; set; }
        public DbSet<FavoritePlaceUser> FavoritePlaceUsers { get; set; }
        public DbSet<RefreshToken> RefreshTokens { get; set; }


        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            builder.Entity<User>()
            .HasMany(x => x.Friends)
            .WithMany();

            builder.Entity<Place>()
            .HasOne(p => p.Manager)
            .WithOne(u => u.Place)
            .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<Place>()
            .HasMany(p => p.Events)
            .WithOne(u => u.Place)
            .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<Event>()
            .HasMany(p => p.Notifications)
            .WithOne(u => u.Event)
            .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<Notification>()
            .HasMany(p => p.Users)
            .WithOne(u => u.Notification)
            .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<NotificationUser>()
            .HasOne(p => p.User)
            .WithMany(u => u.Notifications)
            .OnDelete(DeleteBehavior.ClientSetNull);


            List<IdentityRole> roles = new List<IdentityRole>
            {
                new IdentityRole
                {
                    Name = "Admin",
                    NormalizedName = "ADMIN"
                },
                new IdentityRole
                {
                    Name = "Manager",
                    NormalizedName = "MANAGER"
                },
                new IdentityRole
                {
                    Name = "User",
                    NormalizedName = "USER"
                }
            };
            builder.Entity<IdentityRole>().HasData(roles);
        }
    }
}