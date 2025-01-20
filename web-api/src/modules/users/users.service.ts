
import { Tbluserinformation } from '@bugz-mono/shared-database';
import { CreateUserDto, FilterCriteria, GetByIdDto, LoginRequestDto, SingleResponseDto, UserGeneralInfoDto, UserInfoDto, } from '@bugz-mono/shared-dtos';
import { BadRequestException, Body, Injectable, Logger,  } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { GenericQueryService } from '../../services/generic-query.service';
import { plainToInstance } from 'class-transformer';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { pick } from '../../services/utilities';

@Injectable()
export class UsersService extends GenericQueryService<Tbluserinformation>{
  private readonly logger = new Logger(UsersService.name);
  private alias='tbluserinformation';
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tbluserinformation) private readonly userRepository: Repository<Tbluserinformation>,
    )  {
    super(userRepository);
  }
  
  async getData(){
    return await { message: 'Hello Users API' };
  }

  async getOne(dto: GetByIdDto): Promise<SingleResponseDto<UserInfoDto>> {
    try {
      const entity = await this.userRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :userId`, { userId: dto.id })
      .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
      .leftJoinAndSelect(`${this.alias}.app`, "app")
      .leftJoinAndSelect('userRoles.role', "role")
      .getOne();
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
  async getGeneralInfo(dto: GetByIdDto): Promise<SingleResponseDto<UserGeneralInfoDto>> {
    try {
  
      const entity = await this.userRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :userId`, { userId: dto.id })
      .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
      .leftJoinAndSelect(`${this.alias}.app`, "app")
      .leftJoinAndSelect('userRoles.role', "role")
      .getOne();
      if (!entity) {
        return {
          success: false,
          message: 'User not found.',
        };
      }
      const user =  {
        id: entity.id,
        username: entity.username,
        profileName: entity.profileName,
        email: entity.email,
        phone: entity.phone,
        image: entity.image,
        gender: entity.gender,
        country: entity.country,
        roles: entity.userRoles.map((user) => pick(user.role, ['id','roleName'])),
        roleNames: entity.roleNames,
        idApp: entity.idApp,
        platform: entity.platform,
        nameApp: entity.app?.appName,
        appVersion : entity.appVersion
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
  async getAll(filtersJson?: string,paginationJson?: string, propertyJson?: string): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = this.userRepository.createQueryBuilder(this.alias)
      .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
      .leftJoinAndSelect(`${this.alias}.app`, "app")
      .leftJoinAndSelect(`${this.alias}.vehicles`, 'vehicles', 'vehicles.isDelete = :isDelete', { isDelete: 0 })
      .leftJoinAndSelect(`vehicles.vehicleType`, 'vehicleType')
      .leftJoinAndSelect(`vehicles.device`, 'device')
      .leftJoinAndSelect('userRoles.role', "role");
        
      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      const total = await queryBuilder.getCount(); 
      
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:50};
      this.applyPagination(queryBuilder,pagination);
      const result= await queryBuilder.getMany();

      const users = result.map(entity => {
        return {
          id: entity.id,
          username: entity.username,
          email:entity.email,
          gender: entity.gender,
          phone: entity.phone,
          profileName:entity.profileName,
          country: entity.country,
          roles: entity.userRoles.map((user) => pick(user.role, ['id','roleName'])),
          roleNames: entity.roleNames,
          appId: entity.app?.id,
          appName: entity.app?.appName,
          appLogo: entity.app?.imageLogo,
          vehicleCount: entity.vehicles.length
        };
      });

      return {result:users, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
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

  async validateUser(dto: LoginRequestDto): Promise<any> {
    this.logger.error('validate user:');
    const user = await this.userRepository.createQueryBuilder(this.alias)
        .where(`${this.alias}.username = :username`, { username: dto.username })
        .orWhere(`${this.alias}.email = :email`, { email: dto.username })
        .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
        .leftJoinAndSelect('userRoles.role', "role")
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .getOne();

    if(!user){
      return null; 
    }
    if(!user.newPassword){
      await this.updatePassword(dto.username,dto.password);
      const newUser = await this.userRepository.findOne({
        where: [{ username: dto.username }, { email: dto.username }],
        relations: { userRoles: true, },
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

  async updateUserGeneralInfo(updateGeneralInfoDto: CreateUserDto): Promise<CreateUserDto> {
    return await updateGeneralInfoDto;
  }

  
}
 