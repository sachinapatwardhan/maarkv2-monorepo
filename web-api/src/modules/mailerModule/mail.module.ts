import { MailerModule } from '@nestjs-modules/mailer';
import { Module } from '@nestjs/common';
import { ConfigModule,  } from '@nestjs/config';
import { MailService } from './mail.service';
import { EmailTemplateModule } from '../emailTemplate/emailTemplate.module';

@Module({
  imports: [
    ConfigModule, 
    EmailTemplateModule,
    MailerModule.forRoot({
      transport: {
        host: 'smtp.zeptomail.com', 
        port:  587, 
        secure: false,
        auth: {
          user: "emailapikey",
          pass: "wSsVR60l/BOlWv17lTz+Jbo4kAhdDgylR050jQSivnP4Sv3G9scyxRbLDQ/0TvMcE2FrHDZBprkunBkI0jtfht8qyV5VDSiF9mqRe1U4J3x17qnvhDzJWWxakRGAK40NwwponWdgEsAj+g=="
          }
      }
    }),
    
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}

// var transport = nodemailer.createTransport({
//   host: "smtp.zeptomail.com",
//   port: 587,
//   auth: {
//   user: "emailapikey",
//   pass: "wSsVR60l/BOlWv17lTz+Jbo4kAhdDgylR050jQSivnP4Sv3G9scyxRbLDQ/0TvMcE2FrHDZBprkunBkI0jtfht8qyV5VDSiF9mqRe1U4J3x17qnvhDzJWWxakRGAK40NwwponWdgEsAj+g=="
//   }
// });
