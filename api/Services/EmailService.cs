using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.User;
using api.Interfaces;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using MimeKit.Text;


namespace api.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _config;
        public EmailService(IConfiguration config)
        {
            _config = config;
        }
        public async Task SendEmailAsync(SendEmailDto requestDto)
        {

            var email = new MimeMessage();
            email.Sender = MailboxAddress.Parse(_config["EmailSettings:Email"]);
            email.To.Add(MailboxAddress.Parse(requestDto.To));
            email.Subject = requestDto.Subject;
            var builder = new BodyBuilder();
            builder.HtmlBody = requestDto.Body;
            email.Body = builder.ToMessageBody();

            using var smtp = new SmtpClient();
            smtp.Connect(_config["EmailSettings:Host"], Int32.Parse(_config["EmailSettings:Port"]!), SecureSocketOptions.StartTls);
            smtp.Authenticate(_config["EmailSettings:Email"], _config["EmailSettings:Password"]);
            await smtp.SendAsync(email);
            smtp.Disconnect(true);
        }
    }
}