import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app/app.module';
// import { DatabaseSeederService } from '@bugz-mono/shared-database';

declare const module: any;

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);
    app.enableCors({ origin: true });
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    // app.useGlobalPipes(
    //   new ValidationPipe({
    //     transform: true,
    //     forbidNonWhitelisted: true,
    //     whitelist: true,
    //   }),
    // );
    app.setGlobalPrefix('api');
    // const seeder = app.get(DatabaseSeederService);
    // await seeder.seed()
    
    // Swagger setup
    const config = new DocumentBuilder()
      .setTitle('Maark API')  
      .setDescription('API documentation for Maark Management')
      .setVersion('1.0')
      .addBearerAuth()  
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('swagger', app, document);  

    const port = process.env.PORT || 3000;
    await app.listen(port);

    if (module.hot) {
      module.hot.accept();
      module.hot.dispose(() => app.close());
    }

    Logger.log(`🚀 Application is running on: http://localhost:${port}/api`);  
  } catch (error) {
    Logger.log( `ERROR booting API: ${error}`)
  }
  
}

bootstrap();
