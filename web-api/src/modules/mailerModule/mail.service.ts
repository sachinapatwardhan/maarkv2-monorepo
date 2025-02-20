import { Injectable } from '@nestjs/common';
import { EmailTemplateService } from '../emailTemplate/emailTemplate.service';
import { replacePlaceholders } from '../../services/utilities';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(
    private readonly mailerService: MailerService,
    private readonly emailTemplateService: EmailTemplateService) {}

    async sendResetPasswordEmail(profileName:string,email:string, newPassword:string, appName:string): Promise<{success:boolean, message:string}> {
      try {
        const template= await this.emailTemplateService.getByName('Forgot Password Email');
        if(template){
          const message = template.emailBody;
          const values = { UserName: profileName, AppName: appName, Email: email, Password: newPassword };
          const token = replacePlaceholders(message, values);
          await this.mailerService.sendMail({
            from:template.emailFrom,
            to:email,
            subject: template.emailSubject,
            html: token,
          });
          console.log(`Confirmation email sent to ${email}..........`);
          return {success:true, message:'Reset Password email sent.'}
          // console.error(`From: ${template.emailFrom}`);
          // console.error(`To: ${email}`);
          // console.error(`Subject: ${template.emailSubject}`);
          // console.error(`Message: ${token}`);
        }
        
      } catch (error) {
        console.error('Error sending email:', error);
        return {success:false, message:error.toString()}
      }
    }




  async sendUserConfirmation(email: string, token: string) {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'Confirm Your Email',
        template: './confirmation', // e.g., 'confirmation.hbs'
        context: {
          token, // Data passed to the template
        },
      });
      console.log(`Confirmation email sent to ${email}`);
    } catch (error) {
      console.error('Error sending email:', error);
    }
  }
}
