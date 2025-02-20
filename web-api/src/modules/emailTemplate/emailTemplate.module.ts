import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TblEmailTemplate,  } from '@bugz-mono/shared-database';
import { EmailTemplateService } from './emailTemplate.service';
import { EmailTemplateController } from './emailTemplate.controller';


@Module({
  imports: [
    TypeOrmModule.forFeature([TblEmailTemplate]),
    ],
  providers: [EmailTemplateService],
  controllers: [EmailTemplateController],
  exports: [EmailTemplateService],
})
export class EmailTemplateModule {}