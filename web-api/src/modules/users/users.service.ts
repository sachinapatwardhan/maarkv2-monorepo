import {
  TblAuditLog,
  TblGpsDeleteCash,
  Tblrole,
  Tbluserinformation,
  Tbluserinrole,
} from '@bugz-mono/shared-database';
import {
  ChangePasswordDto,
  FilterCriteria,
  GetByIdDto,
  LoginRequestDto,
  SelectItemDto,
  SingleResponseDto,
  UserGeneralInfoDto,
  UserInfoDto,
} from '@bugz-mono/shared-dtos';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { GenericQueryService } from '../../services/generic-query.service';

import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { pick } from '../../services/utilities';
import { MailService } from '../mailerModule/mail.service';
import { GpsDeleteCashService } from '../gpsDeleteCash/gpsDeleteCash.service';
import { AuditLogService } from '../auditLog/auditLog.service';

@Injectable()
export class UsersService extends GenericQueryService<Tbluserinformation> {
  private readonly logger = new Logger(UsersService.name);
  private alias = 'tbluserinformation';
  constructor(
    private readonly dataSource: DataSource,
    private readonly mailService: MailService,
    private readonly gpsDeleteCacheService: GpsDeleteCashService,
    private readonly auditLogService: AuditLogService,
    @InjectRepository(Tbluserinformation)
    private readonly userRepository: Repository<Tbluserinformation>
  ) {
    super(userRepository);
  }
  async getData() {
    return await { message: 'Hello Users API' };
  }
  async getOne(dto: GetByIdDto): Promise<SingleResponseDto<UserInfoDto>> {
    try {
      const entity = await this.userRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :userId`, { userId: dto.id })
        .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect('userRoles.role', 'role')
        .getOne();
      if (!entity) {
        return {
          success: false,
          message: 'User not found.',
        };
      }
      const user: UserInfoDto = {
        id: entity.id,
        username: entity.username,
        profileName: entity.profileName,
        email: entity.email,
        gender: entity.gender,
        country: entity.country,
        roleNames: entity.roleNames,
      };
      user.roles = entity.userRoles.map((role) => ({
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
  async getGeneralInfo(
    userId: number
  ): Promise<UserGeneralInfoDto | null | undefined> {
    try {
      const entity = await this.userRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :userId`, { userId: userId })
        .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect('userRoles.role', 'role')
        .getOne();
      const user: UserGeneralInfoDto = {
        id: entity.id,
        username: entity.username,
        profileName: entity.profileName,
        email: entity.email,
        phone: entity.phone,
        gender: entity.gender,
        country: entity.country,
        stateProvince: entity.stateProvince,
        city: entity.city,
        roles: entity.userRoles.map((userRole) => {
          return {
            id: userRole?.role?.id,
            name: userRole?.role?.roleName,
          };
        }),
        roleNames: entity.roleNames,
        idApp: entity.app?.id,
        platform: entity.platform,
        nameApp: entity.app?.appName,
        appVersion: entity.appVersion,
      };
      return user;
    } catch (error) {
      throw error;
    }
  }
  async getAll(
    filtersJson?: string,
    paginationJson?: string,
    propertyJson?: string
  ): Promise<{ result: SelectItemDto[]; total: number }> {
    try {
      const queryBuilder = this.userRepository
        .createQueryBuilder(this.alias)
        .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(
          `${this.alias}.vehicles`,
          'vehicles',
          'vehicles.isDelete = :isDelete',
          { isDelete: 0 }
        )
        .leftJoinAndSelect(`vehicles.vehicleType`, 'vehicleType')
        .leftJoinAndSelect(`vehicles.device`, 'device')
        .leftJoinAndSelect('userRoles.role', 'role')
        .orderBy(`${this.alias}.createdby`, 'DESC');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);
      const total = await queryBuilder.getCount();

      const pagination: Pagination = paginationJson
        ? JSON.parse(paginationJson)
        : { page: 1, limit: 50 };
      this.applyPagination(queryBuilder, pagination);
      const result = await queryBuilder.getMany();

      const users = result.map((entity) => {
        return {
          id: entity.id,
          username: entity.username,
          email: entity.email,
          gender: entity.gender,
          phone: entity.phone,
          profileName: entity.profileName,
          country: entity.country,
          stateProvince: entity.stateProvince,
          city: entity.city,
          roles: entity.userRoles.map((userRole) => {
            return {
              id: userRole?.role?.id,
              name: userRole?.role?.roleName,
            };
          }),
          roleNames: entity.roleNames,
          appId: entity.app?.id,
          appName: entity.app?.appName,
          appLogo: entity.app?.imageLogo,
          vehicleCount: entity.vehicles.length,
        };
      });

      return { result: users, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getAllCustomers(
    idApp?: number
  ): Promise<{ result: any[]; total: number }> {
    try {
      const queryBuilder = this.userRepository
        .createQueryBuilder(this.alias)
        .select([
          `${this.alias}.id`,
          `${this.alias}.email`,
          `${this.alias}.username`,
        ])
        .distinct(true)
        .where(`role.id= :roleId`, { roleId: 3 })
        .andWhere(`${this.alias}.email != ''`)
        .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
        .leftJoinAndSelect('userRoles.role', 'role')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .orderBy(`${this.alias}.email`, 'ASC');
      if (idApp) {
        queryBuilder.andWhere(`${this.alias}.idApp= :idApp`, { idApp: idApp });
      }

      const total = await queryBuilder.getCount();
      const result = await queryBuilder.getMany();
      const customers = result.map((entity) => {
        return {
          id: entity.id,
          name: entity.email,
          tag: entity.phone,
        };
      });
      return { result: customers, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  /**
   * @param idApps optional list of app IDs; if provided only sales agents
   * belonging to these apps will be returned.
   */
  async getAllSalesAgents(
    idApps?: number[]
  ): Promise<{ result: any[]; total: number }> {
    try {
      const queryBuilder = this.userRepository
        .createQueryBuilder(this.alias)
        .where(`role.id= :roleId`, { roleId: 13 })
        .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
        .leftJoinAndSelect('userRoles.role', 'role')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .orderBy(`${this.alias}.email`, 'ASC');

      if (idApps && idApps.length > 0) {
        queryBuilder.andWhere(`${this.alias}.idApp IN (:...idApps)`, {
          idApps,
        });
      }

      const total = await queryBuilder.getCount();
      const result = await queryBuilder.getMany();
      const salesAgents = result.map((entity) => {
        return {
          id: entity.id,
          name: `${entity.email} (${entity.app?.appName})`,
          tag: entity.phone,
        };
      });
      return { result: salesAgents, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getAllDistributors(): Promise<{ result: any[]; total: number }> {
    try {
      const queryBuilder = this.userRepository
        .createQueryBuilder(this.alias)
        .where(`role.id= :roleId`, { roleId: 16 })
        .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect('userRoles.role', 'role')
        .orderBy(`${this.alias}.email`, 'ASC');

      const total = await queryBuilder.getCount();
      const result = await queryBuilder.getMany();
      const distributors = result.map((entity) => {
        return {
          id: entity.id,
          name: `${entity.email} (${entity.app.appName})`,
          tag: entity.phone,
        };
      });
      return { result: distributors, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getAllAgentRetailers(): Promise<{ result: any[]; total: number }> {
    try {
      const queryBuilder = this.userRepository
        .createQueryBuilder(this.alias)
        .where(`role.id= :roleId`, { roleId: 14 })
        .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect('userRoles.role', 'role')
        .orderBy(`${this.alias}.email`, 'ASC');

      const total = await queryBuilder.getCount();
      const result = await queryBuilder.getMany();
      const distributors = result.map((entity) => {
        return {
          id: entity.id,
          name: `${entity.email} (${entity.app.appName})`,
          tag: entity.phone,
        };
      });
      return { result: distributors, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async validateUser(dto: LoginRequestDto): Promise<any> {
    const user = await this.userRepository
      .createQueryBuilder(this.alias)
      .where(`${this.alias}.username = :username`, { username: dto.username })
      .orWhere(`${this.alias}.email = :email`, { email: dto.username })
      .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
      .leftJoinAndSelect('userRoles.role', 'role')
      .leftJoinAndSelect(`${this.alias}.app`, 'app')
      .getOne();

    if (!user) {
      return null;
    }
    // console.log('user:', user);
    if (!user.newPassword) {
      await this.updatePassword(dto.username, dto.password, user.email);
      const newUser = await this.userRepository.findOne({
        where: [{ username: dto.username }, { email: dto.username }],
        relations: { userRoles: true },
      });
      if (
        newUser &&
        (await bcrypt.compare(dto.password, newUser.newPassword))
      ) {
        return user;
      } else {
        return null;
      }
    }
    if (user && (await bcrypt.compare(dto.password, user.newPassword))) {
      return user;
    } else {
      return null;
    }
  }
  async updatePassword(
    username: string,
    newPassword: string,
    modifiedBy: string
  ): Promise<boolean> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const user = await queryRunner.manager.findOne(Tbluserinformation, {
        where: [{ username: username }, { email: username }],
      });
      if (!user) {
        return;
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      user.newPassword = hashedPassword;
      user.modifiedby = modifiedBy;
      user.modifiedDate = new Date();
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
      const user = await this.userRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :userId`, { userId: userId })
        .getOne();
      if (!user) {
        throw new NotFoundException('User not found');
      }
      user.refreshToken = await bcrypt.hash(refreshToken, 10);
      await queryRunner.startTransaction();
      const newUser = await queryRunner.manager.save<Tbluserinformation>(user);
      await queryRunner.commitTransaction();
      return newUser;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('updateRefreshToken=>', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async createGeneralInfo(
    dto: UserGeneralInfoDto,
    userId: number,
    queryRunner?: QueryRunner
  ) {
    const runner = queryRunner || this.dataSource.createQueryRunner();
    let ownTransaction = false;

    if (!queryRunner) {
      await runner.connect();
      await runner.startTransaction();
      ownTransaction = true;
    }
    try {
      const duplicateUser = await runner.manager.findOne(Tbluserinformation, {
        where: [{ username: dto.username }, { email: dto.email }],
      });
      if (duplicateUser) {
        if (duplicateUser.username === dto.username) {
          throw new ConflictException('Username is already in use.');
        }
        if (duplicateUser.email === dto.email) {
          throw new ConflictException('Email is already in use.');
        }
      }

      const creator = await runner.manager.findOne(Tbluserinformation, {
        where: { id: userId },
      });
      const newUser = runner.manager.create(Tbluserinformation, dto);
      if (dto.password) {
        const hashedPassword = await bcrypt.hash(dto.password, 10);
        newUser.newPassword = hashedPassword;
      }
      newUser.createdby = creator.username;
      newUser.createdDate = new Date();
      const newlyCreatedUser = await runner.manager.save(newUser);
      if (newlyCreatedUser && dto.roles) {
        for (const role of dto.roles) {
          const newUserRole = runner.manager.create(Tbluserinrole, {
            userId: newlyCreatedUser.id,
            roleId: role.id,
          });
          await runner.manager.save(Tbluserinrole, newUserRole);
        }
      }
      const auditLog: TblAuditLog = {
        createdby: creator.username,
        createddate: new Date(),
        type: 'SaveCustomer',
        message: `User created id: ${newlyCreatedUser.id} email: ${newlyCreatedUser.email}`,
      };
      const result = await this.auditLogService.create(auditLog, runner);
      if (!result.success) {
        return { success: result.success, message: result.error.message };
      }
      if (ownTransaction) await runner.commitTransaction();
      return newlyCreatedUser;
    } catch (error) {
      if (ownTransaction) await runner.rollbackTransaction();
      this.logger.error('createGeneralInfo=>', error);
      throw error;
    } finally {
      if (ownTransaction) await runner.release();
    }
  }
  async updateGeneralInfo(dto: UserGeneralInfoDto, queryRunner?: QueryRunner) {
    this.logger.error('--------------------------------------------');
    this.logger.error('dto:', JSON.stringify(dto));
    const runner = queryRunner || this.dataSource.createQueryRunner();
    let ownTransaction = false;
    if (!queryRunner) {
      await runner.connect();
      await runner.startTransaction();
      ownTransaction = true;
    }
    try {
      const user = await this.userRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :userId`, { userId: dto.id })
        .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
        .getOne();
      if (!user) {
        throw new NotFoundException('User not found');
      }
      user.profileName = dto.profileName;
      user.gender = dto.gender;
      user.phone = dto.phone;
      user.country = dto.country;
      user.stateProvince = dto.stateProvince;
      user.city = dto.city;
      user.appVersion = dto.appVersion;
      user.platform = dto.platform;
      const updatedUser = await runner.manager.save<Tbluserinformation>(user);
      if (dto.roles) {
        await runner.manager.delete<Tbluserinrole>(Tbluserinrole, {
          user: { id: user.id },
        });
        for (const role of dto.roles) {
          const newUserRole = runner.manager.create(Tbluserinrole, {
            userId: updatedUser.id,
            roleId: role.id,
          });
          await runner.manager.save(Tbluserinrole, newUserRole);
        }
      }
      if (ownTransaction) await runner.commitTransaction();
      return this.getGeneralInfo(updatedUser.id);
    } catch (error) {
      if (ownTransaction) await runner.rollbackTransaction();
      this.logger.error('updateGeneralInfo=>', error);
      throw error;
    } finally {
      if (ownTransaction) await runner.release();
    }
  }
  async updateUserInfo(dto: UserInfoDto) {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.startTransaction();
      const user = await this.userRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :userId`, { userId: dto.id })
        .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect('userRoles.role', 'role')
        .getOne();
      if (!user) {
        throw new NotFoundException('User not found');
      }
      user.profileName = dto.profileName;
      user.image = dto.image;
      user.gender = dto.gender;
      user.phone = dto.phone;
      user.country = dto.country;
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
      this.logger.error('updateUserInfo=>', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async ChangePasswordRequest(
    dto: ChangePasswordDto,
    modifiedBy: number
  ): Promise<any> {
    let result = false;
    try {
      const userToChange = await this.userRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :userId`, { userId: dto.id })
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .getOne();
      if (!userToChange) {
        return {
          status: false,
          message: 'Could not locate User, whose password is to be changed',
        };
      }
      const userChanging = await this.userRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :userId`, { userId: modifiedBy })
        .getOne();
      if (!userChanging) {
        return {
          status: false,
          message: 'Could not locate User who is changing password',
        };
      }
      if (
        userChanging &&
        (await bcrypt.compare(dto.currentPassword, userChanging.newPassword))
      ) {
        result = await this.updatePassword(
          userToChange.email,
          dto.newPassword,
          userChanging.email
        );
        if (result) {
          // const result= await this.mailService.sendResetPasswordEmail(userToChange.profileName,userToChange.email, dto.newPassword, userToChange.app?.appName)
          return { status: true, message: 'Password updated. ' };
        }
      } else {
        return { status: false, message: 'Password did not match.' };
      }
    } catch (error) {
      return { status: false, message: error };
    } finally {
    }
  }

  async deleteCustomer(
    deletedByID: number,
    deletedUserID: number,
    queryRunner?: QueryRunner
  ): Promise<any> {
    const runner = queryRunner || this.dataSource.createQueryRunner();
    let ownTransaction = false;

    if (!queryRunner) {
      await runner.connect();
      await runner.startTransaction();
      ownTransaction = true;
    }
    try {
      const userToDelete = await runner.manager.findOne(Tbluserinformation, {
        where: [{ id: deletedUserID }],
      });
      if (!userToDelete) {
        return {
          success: false,
          message: 'Could not locate User to be deleted',
        };
      }
      const userDeleting = await runner.manager.findOne(Tbluserinformation, {
        where: [{ id: deletedByID }],
      });
      if (!userDeleting) {
        return {
          success: false,
          message: 'Could not locate User who is deleting',
        };
      }
      const deleteCash: TblGpsDeleteCash = {
        CreatedBy: userDeleting.email,
        CreatedDate: new Date(),
        idUser: deletedUserID,
        RequestType: 'AccountDelete',
        Status: 'Pending',
      };
      let result = await this.gpsDeleteCacheService.create(deleteCash, runner);
      if (!result.success) {
        return { success: result.success, message: result.error.message };
      }
      const auditLog: TblAuditLog = {
        createdby: userDeleting.username,
        createddate: new Date(),
        type: 'Delete Customer',
        message: `Delete customer id: (${userToDelete.id}) email: ${userToDelete.email} `,
      };
      result = await this.auditLogService.create(auditLog, runner);
      if (!result.success) {
        return { success: result.success, message: result.error.message };
      }
      if (ownTransaction) await runner.commitTransaction();
      return { success: true, message: 'Delete customer success' };
    } catch (error) {
      console.log('error in userService: ', error.message);
      if (ownTransaction) await runner.rollbackTransaction();
      return {
        success: false,
        message: 'Delete customer failed',
        error: error,
      };
    } finally {
      if (ownTransaction) await runner.release();
    }
  }
}
