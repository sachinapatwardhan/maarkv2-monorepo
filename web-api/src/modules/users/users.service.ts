
import { Tbluserinformation } from '@bugz-mono/shared-database';
import { CreateUserDto, GetByIdDto, LoginRequestDto,  MultiResponseDto,  SingleResponseDto, UserInfoDto, } from '@bugz-mono/shared-dtos';
import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { GenericQueryService } from '../../services/generic-query.service';
import { plainToInstance } from 'class-transformer';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { error } from 'console';

@Injectable()
export class UsersService extends GenericQueryService<Tbluserinformation>{
  private readonly logger = new Logger(UsersService.name);
  
  constructor(private readonly dataSource: DataSource,
      @InjectRepository(Tbluserinformation) readonly userRepository: Repository<Tbluserinformation>,)  {
    super(userRepository);
  }
  
  async getData(){
    return await { message: 'Hello Users API' };
  }

  async getOne(dto: GetByIdDto): Promise<SingleResponseDto<UserInfoDto>> {
    try {
      const entity = await this.userRepository.findOne({ where: { id: dto.id }, relations: ['roles'], });
      if (!entity) {
        return {
          success: false,
          message: 'User not found.',
        };
      }
      const user : UserInfoDto = {
        id: entity.id,
        username: entity.username,
        profileName: entity.profileName,
        email: entity.email,
        gender: entity.gender,
        country: entity.country,
        roleNames: entity.roleNames,
      };
      return {
        success: true,
        message: 'User found.',
        data: {
          result: user,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching User. ${error}`,
      };  
    }
  }
  
  async findAll(filtersJson?: string, sortJson?: string, paginationJson?: string, joinsJson?: string) : Promise<MultiResponseDto<UserInfoDto>>{
    try {
      const result = await this.query(filtersJson,sortJson,paginationJson,joinsJson);
      const users = result.data.map((user) => ({
        id: user.id,
        username: user.username,
        email: user.email,
        profileName: user.profileName,
        gender: user.gender,
        country:user.country,
        roleNames: user.roleNames, 
      }));
      return {
        success: true,
        message: 'User(s) found.',
        data: {
          result: users,
          resultCount: result.total,
        },
      };  
    } catch (err) {
      this.logger.log(err);
      return {
        success: false,
        message: `User(s) not found. ${error}`,
      };
    }
  }
  
  async create(dto: CreateUserDto): Promise<SingleResponseDto<UserInfoDto>> {
    try {
      const existingUser = await this.dataSource.getRepository(Tbluserinformation).findOne({ where: [{ username: dto.username }, { email: dto.email }], });
      if (existingUser) {
        return {
          success: false,
          message: 'Username or email already in use.',
        };
      }
      dto.password = await bcrypt.hash(dto.password, 10);
      const newUser = this.dataSource.getRepository(Tbluserinformation).create(dto);  
      const user: UserInfoDto = plainToInstance(UserInfoDto, newUser);
      return {
        success: true,
        message: 'User created.',
        data: {
          result: user,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error creating user. ${error}`,
      };
    }
  }

  async validateUser(dto: LoginRequestDto): Promise<Tbluserinformation|null> {
    this.logger.error('validate user:');
    const user = await this.userRepository.findOne({
      where: [{ username: dto.username }, { email: dto.username }],
      relations: { roles: true, },
    });
    if(!user){
      return null; 
    }
    if(!user.newPassword){
      await this.updatePassword(dto.username,dto.password);
      const newUser = await this.userRepository.findOne({
        where: [{ username: dto.username }, { email: dto.username }],
        relations: { roles: true, },
      });
      if (newUser && (await bcrypt.compare(dto.password, newUser.newPassword))) {
        return user;
      }
      else{
        return null;
      }
    }
    if (user && (await bcrypt.compare(dto.password, user.newPassword))) {
      return user;
    }
    else{
      return null;
    }
  }

  async updatePassword(username: string, newPassword: string): Promise<void> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const user = await queryRunner.manager.findOne(Tbluserinformation, {
        where: [{ username: username }, { email: username }]
      });
      if (!user) {
        return;
      }
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      user.newPassword = hashedPassword;
      await queryRunner.manager.save(Tbluserinformation, user);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException('Failed to update password');
    } finally {
      await queryRunner.release();
    }
  }

  // async updateDbRefreshToken(userId:number, refToken:string){
  //   try {
  //     const entity = await  this.userRepository.findOne({ where:{ id: userId }});
  //     if(entity){
  //       entity.refreshToken = refToken;
  //       this.userRepository.save(entity);
  //     }
  //     return true;  
  //   } catch (error) {
  //     this.logger.error(error);
  //     return false;
  //   }
  // }
  // async validateDbRefreshToken(userId:number, refToken:string){
  //   try {
  //     const entity = await  this.userRepository.findOne({ where:{ id: userId }});
  //     if(entity && entity.refreshToken===refToken){
  //       return true;    
  //     }
  //     return false;
  //   } catch (error) {
  //     this.logger.error(error);
  //     return false;
  //   }
  // }


  
}
 