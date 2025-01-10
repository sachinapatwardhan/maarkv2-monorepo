import { Module, } from '@nestjs/common';
import { ConfigModule, } from '@nestjs/config';
import * as path from 'path';


import { TypeOrmConfigModule } from './typeorm-config.module';

@Module({
  imports:[
    ConfigModule.forRoot({
      envFilePath: [
        path.resolve(__dirname, '../../../../.env'),  // path to the common .env file
        path.resolve(__dirname, '../../../../.env.' + process.env['NODE_ENV'])  // environment-specific override
      ],
      isGlobal: true,  // makes ConfigService available across the entire app
    }),
    TypeOrmConfigModule
  ],
  controllers: [],
  
})
export class SharedDatabaseModule {
  
  

}
