import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app/app.module';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';

declare const module: NodeJS.Module & {
  hot?: {
    accept(callback?: () => void): void;
    dispose(callback: (data: unknown) => void): void;
  };
};

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);
    app.enableCors({
      origin: '*',
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
      credentials: true, // If cookies or Authorization headers are used
    });

    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    app.setGlobalPrefix('api');
    
    // Swagger setup
    const config = new DocumentBuilder()
      .setTitle('Maark API')  
      .setDescription('API documentation for Maark Management')
      .setVersion('1.0')
      .addBearerAuth()  
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('swagger', app, document);  

    console.log('api port:',process.env.API_PORT);
    const port = process.env.API_PORT || 3000;
    await app.listen(port);

    // if (module.hot) {
    //   module.hot.accept();
    //   module.hot.dispose(() => app.close());
    // }
    Logger.log(`🚀 Application is running on: ${port}/api`);  
  } catch (error) {
    Logger.log( `ERROR booting API : ${error}`)
  }
  
}

bootstrap();
