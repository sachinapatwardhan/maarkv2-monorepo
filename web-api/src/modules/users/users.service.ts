
import { Tblcountrymgmt, Tbluserinformation, Tbluserinrole } from '@bugz-mono/shared-database';
import { CreateUserDto, FilterCriteria, GetByIdDto, LoginRequestDto, SelectItemDto, SingleResponseDto, UpdatePasswordDto, UserGeneralInfoDto, UserInfoDto, } from '@bugz-mono/shared-dtos';
import { BadRequestException, Body, ConflictException, Injectable, Logger, NotFoundException, UnauthorizedException,  } from '@nestjs/common';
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
      user.roles = entity.userRoles.map(role => ({
        id: role.roleId, // Adjust keys based on your database schema
        name: role.role.roleName, // Adjust keys based on your database schema
      }));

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
  async getAll(filtersJson?: string,paginationJson?: string, propertyJson?: string): Promise<{result:SelectItemDto[], total:number}> {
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
  
  async getAllSalesAgents(): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = this.userRepository.createQueryBuilder(this.alias)
      .where(`role.id= :roleId`, { roleId: 13})
      .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
      .leftJoinAndSelect('userRoles.role', "role")
      .leftJoinAndSelect(`${this.alias}.app`, 'app')
      .orderBy(`${this.alias}.email`, "ASC") ;

      const total = await queryBuilder.getCount(); 
      const result= await queryBuilder.getMany();
      const salesAgents = result.map(entity => {
        return {
          id: entity.id,
          name: `${entity.email} (${entity.app?.appName})`,
          tag: entity.phone
        };
      });
      return {result:salesAgents, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }

  async getAllDistributors(): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = this.userRepository.createQueryBuilder(this.alias)
      .where(`role.id= :roleId`, { roleId: 16})
      .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
      .leftJoinAndSelect(`${this.alias}.app`, 'app')
      .leftJoinAndSelect('userRoles.role', "role")
      .orderBy(`${this.alias}.email`, "ASC") ;

      const total = await queryBuilder.getCount(); 
      const result= await queryBuilder.getMany();
      const distributors = result.map(entity => {
        return {
          id: entity.id,
          name: `${entity.email} (${entity.app.appName})`,
          tag: entity.phone
        };
      });
      return {result:distributors, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getAllAgentRetailers(): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = this.userRepository.createQueryBuilder(this.alias)
      .where(`role.id= :roleId`, { roleId: 14})
      .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
      .leftJoinAndSelect(`${this.alias}.app`, 'app')
      .leftJoinAndSelect('userRoles.role', "role")
      .orderBy(`${this.alias}.email`, "ASC") ;

      const total = await queryBuilder.getCount(); 
      const result= await queryBuilder.getMany();
      const distributors = result.map(entity => {
        return {
          id: entity.id,
          name: `${entity.email} (${entity.app.appName})`,
          tag: entity.phone
        };
      });
      return {result:distributors, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }

  async validateUser(dto: LoginRequestDto): Promise<any> {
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
  async updatePassword(username: string, newPassword: string): Promise<boolean> {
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
      return true;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException('Failed to update password');
    } finally {
      await queryRunner.release();
    }
  }

  async validateRefreshToken(userId: number, refreshToken: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user || !user.refreshToken) throw new UnauthorizedException();

    const isMatch = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!isMatch) throw new UnauthorizedException();
    return isMatch;
  }

  async updateRefreshToken(userId: number, refreshToken: string) {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try { 
      const user = await this.userRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :userId`, { userId: userId })
      .getOne();
      if (!user) {
        throw new NotFoundException('User not found');
      }
      user.refreshToken = await bcrypt.hash(refreshToken, 10);
      await queryRunner.startTransaction();
      const newUser= await queryRunner.manager.save<Tbluserinformation>(user);
      await queryRunner.commitTransaction();
      return newUser;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error("updateRefreshToken=>",error);
      throw error;
    } finally {
      await queryRunner.release();
    }  
  }
  async createGeneralInfo(dto:UserGeneralInfoDto){
      const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      try { 
        const duplicateUser = await queryRunner.manager.findOne(Tbluserinformation, 
          { where: [ { username: dto.username }, { email: dto.email } ] });
        if (duplicateUser) {
          if (duplicateUser.username === dto.username) {
            throw new ConflictException('Username is already in use.');
          }
          if (duplicateUser.email === dto.email) {
            throw new ConflictException('Email is already in use.');
          }
        }
        await queryRunner.startTransaction();
        const newApp= queryRunner.manager.create(Tbluserinformation, dto);
         const newlyCreatedApp = await queryRunner.manager.save(newApp);
        await queryRunner.commitTransaction();
        return newlyCreatedApp;
      } catch (error) {
        await queryRunner.rollbackTransaction();
        this.logger.error("createGeneralInfo=>",error);
        throw error;
      } finally {
        await queryRunner.release();
      }  
    }
  async updateGeneralInfo(dto:UserGeneralInfoDto){
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try { 
      const user = await this.userRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :userId`, { userId: dto.id })
      .getOne();
      if (!user) {
        throw new NotFoundException('User not found');
      }
      user.profileName=dto.profileName;
      user.image=dto.image;
      user.gender=dto.gender;
      user.phone=dto.phone;
      user.country=dto.country;
      user.appVersion=dto.appVersion;
      user.platform=dto.platform;
      console.log('user now:', JSON.stringify(user));
      await queryRunner.startTransaction();
      const newUser= await queryRunner.manager.save<Tbluserinformation>(user);
      await queryRunner.commitTransaction();
      return newUser;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error("updateGeneralInfo=>",error);
      throw error;
    } finally {
      await queryRunner.release();
    }  
  }

  async updateUserInfo(dto:UserInfoDto){
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try { 
      await queryRunner.startTransaction();
      const user = await this.userRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :userId`, { userId: dto.id })
      .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
      .leftJoinAndSelect(`${this.alias}.app`, "app")
      .leftJoinAndSelect('userRoles.role', "role")
      .getOne();
      if (!user) {
        throw new NotFoundException('User not found');
      }
      user.profileName=dto.profileName;
      user.image=dto.image;
      user.gender=dto.gender;
      user.phone=dto.phone;
      user.country=dto.country;
      await queryRunner.manager.delete<Tbluserinrole>(Tbluserinrole, {
        user: { id: user.id },
      });
      const userRoles = dto.roles.map((role) => {
        const userInRole = new Tbluserinrole();
        userInRole.userId = user.id;
        userInRole.roleId = role.id;
        return userInRole;
      });
      await queryRunner.manager.save(Tbluserinrole, userRoles);
      await queryRunner.commitTransaction();
      return dto;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error("updateUserInfo=>",error);
      throw error;
    } finally {
      await queryRunner.release();
    }  
  }
  async CheckAndUpdatePassword(dto:UpdatePasswordDto):Promise<any> {
    let result=false;
    try { 
      const user = await this.userRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :userId`, { userId: dto.id })
      .getOne();
      if (!user) {
        return { status:false, message:'User not found'};
      }
      if (!(await bcrypt.compare(dto.currentPassword, user.newPassword))) {
        // throw new NotFoundException('incorrect password');
        return { status:false, message:'Incorrect Password'};
      }
      result= await this.updatePassword(user.email, dto.newPassword);
      if(result){
        return { status:true, message:'Password updated'};
      }
    } catch (error) {
      this.logger.error("updateUserInfo=>",error);
      return { status:false, message:error};
    } finally {
      
    }  
  }
  

  
}
 