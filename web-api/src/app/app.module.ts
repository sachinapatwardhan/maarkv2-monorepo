import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as path from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from '../modules/users/users.module';
import {
  SharedDatabaseModule,
  TypeOrmConfigModule,
} from '@bugz-mono/shared-database';
import { RolesModule } from '../modules/roles/roles.module';

import { AuthModule } from '../modules/auth/auth.module';
import { AlarmsModule } from '../modules/alarms/alarms.module';
import { GpsDevicesModule } from '../modules/gpsDevices/gpsDevices.module';
import { TelCompanyModule } from '../modules/telCompany/telCompany.module';
import { CountryModule } from '../modules/countries/countries.module';
import { SimDetailModule } from '../modules/simDetail/simDetail.module';
import { VehiclesModule } from '../modules/vehicles/vehicles.module';
import { CustomersModule } from '../modules/customers/customers.module';

import { LoggerMiddleware } from '../middleware/logger.middleware';
import { DistributorsModule } from '../modules/distributors/distributors.module';
import { BillingsModule } from '../modules/billings/billings.module';
import { AppInfoModule } from '../modules/appInfo/appInfo.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { PermissionsModule } from '../modules/permissions/permissions.module';
import { GpsDataModule } from '../modules/gpsData/gpsData.module';
import { AssignModule } from '../modules/assign/assign.module';
import { EmailTemplateModule } from '../modules/emailTemplate/emailTemplate.module';
import { MailModule } from '../modules/mailerModule/mail.module';
import { GpsDeleteCashModule } from '../modules/gpsDeleteCash/gpsDeleteCash.module';
import { AuditLogModule } from '../modules/auditLog/auditLog.module';
import { VehicleGroupsModule } from '../modules/vehicleGroups/vehicleGroups.module';
import { OrderServiceModule } from '../modules/orderService/orderService.module';
import { DeviceAssignmentsModule } from '../modules/deviceAssignments/device-assignments.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: [
        path.resolve(__dirname, '../../../.env'), // path to the common .env file
        path.resolve(__dirname, '../../../.env.' + process.env.NODE_ENV), // environment-specific override
      ],
      isGlobal: true,
      cache: true,
    }),

    SharedDatabaseModule,
    TypeOrmConfigModule,
    AppInfoModule,
    AuthModule,
    AlarmsModule,
    BillingsModule,
    CountryModule,
    CustomersModule,
    DistributorsModule,
    GpsDevicesModule,
    RolesModule,
    SimDetailModule,
    TelCompanyModule,
    UsersModule,
    VehiclesModule,
    PermissionsModule,
    GpsDataModule,
    AssignModule,
    DeviceAssignmentsModule,
    EmailTemplateModule,
    MailModule,
    GpsDeleteCashModule,
    AuditLogModule,
    VehicleGroupsModule,
    OrderServiceModule,
    ServeStaticModule.forRoot(
      {
        rootPath: path.join(__dirname, 'uploads'), // serve the 'uploads' folder statically
        serveRoot: '/uploads', // accessible at /uploads
      },
      {
        rootPath: path.join(__dirname, 'MediaUploads'), // serve the 'MediaUploads' folder statically
        serveRoot: '/MediaUploads',
        serveStaticOptions: {
          index: false, // Disable default index.html
        },
      }
    ),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*'); // Apply to all routes
    // consumer.apply(CorsMiddleware).forRoutes('*'); // Apply to all routes
  }
}
