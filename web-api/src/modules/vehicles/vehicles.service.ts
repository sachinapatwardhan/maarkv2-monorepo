/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  TblAuditLog,
  Tblgpsdevice,
  Tbllicencemanager,
  Tbluserinformation,
  Tblvehicle,
  Tblvehicletype,
} from '@bugz-mono/shared-database';
import {
  FilterCriteria,
  GetByIdDto,
  SelectItemDto,
  SingleResponseDto,
  VehicleDetailInfoDto,
  VehicleGeneralInfoDto,
  VehicleInfoDto,
  VehicleInfoExcelDataDto,
  VehicleRenewalDto,
} from '@bugz-mono/shared-dtos';
import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { SimDetailService } from '../simDetail/simDetail.service';
import { CountriesService } from '../countries/countries.service';
import * as XLSX from 'xlsx';
import { join } from 'path';
import { generateRandomFileName, pick } from '../../services/utilities';
import { AuditLogService } from '../auditLog/auditLog.service';

@Injectable()
export class VehiclesService extends GenericQueryService<Tblvehicle> {
  private readonly logger = new Logger(VehiclesService.name);
  private alias = 'tblvehicle';

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblvehicle)
    private readonly vehicleRepository: Repository<Tblvehicle>,
    private readonly auditLogService: AuditLogService
  ) {
    super(vehicleRepository);
  }

  async getData() {
    return await { message: 'Hello from Vehicle API' };
  }
  async getOne(dto: GetByIdDto): Promise<any> {
    try {
      const entity = await this.vehicleRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :vehicleId`, { vehicleId: dto.id })
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(`${this.alias}.group`, 'group')
        .leftJoinAndSelect(`${this.alias}.user`, 'user')
        .leftJoinAndSelect(`${this.alias}.device`, 'device')
        .leftJoinAndSelect(`device.licences`, 'licences')
        .leftJoinAndSelect(`device.simDetail`, 'simDetail')
        .leftJoinAndSelect(`simDetail.telCo`, 'telCo')
        .leftJoinAndSelect(`${this.alias}.vehicleType`, 'vehicleType')
        .getOne();
      // return entity;
      const vehicle: VehicleInfoDto = {
        id: entity.id,
        vehicleName: entity.name,
        isOnline: entity.isOnline,
        user: {
          id: entity.user?.id,
          name: entity.user?.email,
          tag: entity.user?.profileName,
        } as SelectItemDto,
        device: {
          id: entity.device?.id,
          name: entity.device?.imei,
          tag: entity.device?.deviceId,
        } as SelectItemDto,
        deviceType: entity.device?.type,
        deviceCompany: entity.deviceCompany,
        activationDate: entity?.device.licences[0]?.createdDate,
        renewaldate: entity.renewaldate,
        handshakDatetime: entity.handshakDatetime,
        sim: {
          id: entity.device?.simDetail?.id,
          name: entity.device?.simDetail?.phoneNum,
          tag: entity.device?.simDetail?.statusColor,
        } as SelectItemDto,
        telCo: {
          id: entity.device?.simDetail?.telCo?.id,
          name: entity.device?.simDetail?.telCo?.name,
        },
        vehicleType: {
          id: entity.vehicleType?.id,
          name: entity.vehicleType?.type,
        } as SelectItemDto,
        group: {
          id: entity.group?.id,
          name: entity.group?.groupName,
        } as SelectItemDto,
      };
      if (entity.device?.licences.length > 0) {
        vehicle.licence = {
          id: entity.device?.licences[0].id,
          name:
            entity.device?.licences[0].licenceType +
            '(' +
            entity.device?.licences[0].licenceRenewalType +
            ')',
          tag: entity.device?.licences[0].licenceStatus,
        };
      }
      return vehicle;
    } catch (error) {
      this.logger.error('getOne=>', error);
    }
  }
  async getAll(
    filtersJson?: string,
    paginationJson?: string
  ): Promise<{ result: any[]; total: number }> {
    try {
      const queryBuilder = await this.vehicleRepository
        .createQueryBuilder(this.alias)
        .leftJoinAndSelect(`${this.alias}.vehicleType`, 'vehicleType')
        .leftJoinAndSelect(`${this.alias}.device`, 'device')
        .leftJoinAndSelect(`device.licences`, 'licences')
        .leftJoinAndSelect(`${this.alias}.group`, 'group')
        .leftJoinAndSelect(`${this.alias}.user`, 'user')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(`device.simDetail`, 'simDetail')
        .leftJoinAndSelect(`simDetail.telCo`, 'telCo')
        .where(`${this.alias}.IsDelete= :deleted`, { deleted: 0 })
        .orderBy(`user.email`, 'DESC');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);

      const total = await queryBuilder.getCount();
      // const qry = await queryBuilder.getQueryAndParameters();
      // console.log('Count : ', total);
      const pagination: Pagination = paginationJson
        ? JSON.parse(paginationJson)
        : { page: 1, limit: 10 };
      this.applyPagination(queryBuilder, pagination);
      const result = await queryBuilder.getMany();
      const vehicles: VehicleInfoDto[] = await result.map((entity) => {
        return {
          id: entity.id,
          vehicleName: entity.name,
          isOnline: entity.isOnline,
          user: {
            id: entity.user?.id,
            name: entity.user?.email,
            tag: entity.user?.profileName,
          },
          device: {
            id: entity.device?.id,
            name: entity.device?.imei,
            tag: entity.device?.deviceId,
          },
          deviceType: entity.device?.type,
          deviceCompany: entity.deviceCompany,
          activationDate: entity?.device.licences[0]?.createdDate,
          renewaldate: entity.renewaldate,
          handshakDatetime: entity.handshakDatetime,
          sim: {
            id: entity.device?.simDetail?.id,
            name: entity.device?.simDetail?.phoneNum,
            tag: entity.device?.simDetail?.statusColor,
          },
          telCo: {
            id: entity.device?.simDetail?.telCo?.id,
            name: entity.device?.simDetail?.telCo?.name,
          },
          vehicleType: {
            id: entity.vehicleType?.id,
            name: entity.vehicleType?.type,
          },
          group: { id: entity.group?.id, name: entity.group?.groupName },
          licence: {
            id: entity.device?.licences[0].id,
            name:
              entity.device?.licences[0].licenceType +
              '(' +
              entity.device?.licences[0].licenceRenewalType +
              ')',
            tag: entity.device?.licences[0].licenceStatus,
          },
        };
      });

      return { result: vehicles, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getGeneralInfo(id: number): Promise<VehicleGeneralInfoDto> {
    try {
      const entity = await this.vehicleRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :vehicleId`, { vehicleId: id })
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(`${this.alias}.user`, 'user')
        .leftJoinAndSelect(`${this.alias}.device`, 'device')
        .leftJoinAndSelect(`${this.alias}.vehicleType`, 'vehicleType')
        .getOne();
      const vehicle: VehicleGeneralInfoDto = {
        id: entity.id,
        idApp: entity.app?.id,
        vehicleName: entity.name,
        vehicelTypeId: entity.vehicleType?.id,
        email: entity.user?.email,
        userId: entity.idUser,
        imei: entity.device?.imei,
        deviceId: entity.deviceId,
      };
      this.logger.log('vehicle:', JSON.stringify(vehicle));
      return vehicle;
    } catch (error) {
      return error;
    }
  }
  async getVehicleTypes(): Promise<Tblvehicletype[]> {
    try {
      return await this.dataSource
        .getRepository(Tblvehicletype)
        .createQueryBuilder(this.alias)
        .getMany();
    } catch (error) {
      this.logger.error('getVehicleTypes=>', error);
    }
  }
  async createGeneralInfo(
    dto: VehicleGeneralInfoDto,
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
      let updatedVehicleId = 0;
      const newVehicle = runner.manager.create(Tblvehicle, dto);
      const creator = await runner.manager.findOne(Tbluserinformation, {
        where: { id: userId },
      });

      let device = null;
      if (dto.imei) {
        device = await runner.manager.findOne(Tblgpsdevice, {
          where: [{ imei: dto.imei, idApp: dto.idApp }],
        });
        if (!device) {
          throw new NotFoundException(`Device with imei ${dto.imei} not found`);
        }
      }
      if (dto.deviceId) {
        device = await runner.manager.findOne(Tblgpsdevice, {
          where: [{ deviceId: dto.deviceId, idApp: dto.idApp }],
        });
        if (!device) {
          throw new NotFoundException(
            `Device with deviceId ${dto.deviceId} not found`
          );
        }
      }
      if (device.status === 'Spoil' || device.status === 'Terminate') {
        throw new ConflictException(
          'Please contact admin. Device error: 1002 (${device.status})'
        );
      }

      newVehicle.deviceCompany = device.company;
      newVehicle.deviceType = device.type;
      newVehicle.isDelete = false;

      const user = await runner.manager.findOne(Tbluserinformation, {
        where: [{ email: dto.email, idApp: dto.idApp }],
      });
      if (!user) {
        throw new NotFoundException(`User with email ${dto.email} not found`);
      }
      const vehicle = await runner.manager
        .createQueryBuilder(Tblvehicle, 'vehicle')
        .where('LOWER(TRIM(vehicle.name)) = LOWER(TRIM(:vehicleName))', {
          vehicleName: dto.vehicleName,
        })
        .andWhere('vehicle.isDelete = :isDeleted', { isDeleted: 0 })
        .andWhere('vehicle.idApp = :idApp', { idApp: dto.idApp })
        .getOne();
      if (vehicle) {
        throw new ConflictException(
          `Vehicle already exists ${dto.vehicleName}`
        );
      }

      // UPDATE VEHICLE IF FOUND AND HAS LICENCE
      const deletedDeviceInVehicle = await runner.manager.findOne(Tblvehicle, {
        where: [
          { deviceId: device.deviceId, isDelete: true, idApp: dto.idApp },
        ],
      });
      if (deletedDeviceInVehicle) {
        newVehicle.id = deletedDeviceInVehicle.id;
        const licenceAssigned = await runner.manager.findOne(
          Tbllicencemanager,
          {
            where: [
              { deviceId: device.deviceId, isDeleted: false, idApp: dto.idApp },
            ],
          }
        );
        if (licenceAssigned) {
          newVehicle.renewaldate = licenceAssigned.expiryDate;
          newVehicle.modifiedBy = creator.username;
          newVehicle.modifiedDate = new Date();
          const updatedVehicle = await runner.manager.save(newVehicle);
          updatedVehicleId = updatedVehicle.id;
          const auditLog: TblAuditLog = {
            type: 'Update Vehicle',
            createdby: creator.email,
            createddate: new Date(),
            message: `update vehicle IMEI: (${device.imei}) user: ${user.email} `,
          };
          await this.auditLogService.create(auditLog, runner);
        } else {
          throw new ConflictException(
            `unable to find licence for device ${device.deviceId}`
          );
        }
      }

      // INSERT VEHICLE IF NOT FOUND AND HAS LICENCE
      const deviceInVehicle = await runner.manager.findOne(Tblvehicle, {
        where: [
          { deviceId: device.deviceId, isDelete: false, idApp: dto.idApp },
        ],
      });
      if (deviceInVehicle) {
        throw new ConflictException(
          `device already assigned to a vehicle ${deviceInVehicle.name}`
        );
      }
      const licenceAssigned = await runner.manager.findOne(Tbllicencemanager, {
        where: [
          { deviceId: device.deviceId, isDeleted: false, idApp: dto.idApp },
        ],
      });
      if (licenceAssigned) {
        newVehicle.renewaldate = licenceAssigned.expiryDate;
        newVehicle.createdBy = creator.username;
        newVehicle.createdDate = new Date();
        const createdVehicle = await runner.manager.save(newVehicle);
        updatedVehicleId = createdVehicle.id;
        const auditLog: TblAuditLog = {
          type: 'Insert Vehicle',
          createdby: creator.email,
          createddate: new Date(),
          message: `insert vehicle IMEI: (${device.imei}) user: ${user.email} `,
        };
        await this.auditLogService.create(auditLog, runner);
      } else {
        throw new ConflictException(
          `unable to find licence for device ${device.deviceId}`
        );
      }
      if (ownTransaction) await runner.commitTransaction();
      return this.getGeneralInfo(updatedVehicleId);
    } catch (error) {
      if (ownTransaction) await runner.rollbackTransaction();
      this.logger.error('createGeneralInfo=>', error);
      throw error;
    } finally {
      if (ownTransaction) await runner.release();
    }
  }
  async updateGeneralInfo(dto: VehicleGeneralInfoDto) {
    // const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    // await queryRunner.connect();
    // try {
    //   const user = await this.userRepository.createQueryBuilder(this.alias)
    //   .where(`${this.alias}.id= :userId`, { userId: dto.id })
    //   .getOne();
    //   if (!user) {
    //     throw new NotFoundException('User not found');
    //   }
    //   user.profileName=dto.profileName;
    //   user.image=dto.image;
    //   user.gender=dto.gender;
    //   user.phone=dto.phone;
    //   user.country=dto.country;
    //   user.appVersion=dto.appVersion;
    //   user.platform=dto.platform;
    //   console.log('user now:', JSON.stringify(user));
    //   await queryRunner.startTransaction();
    //   const newUser= await queryRunner.manager.save<Tbluserinformation>(user);
    //   await queryRunner.commitTransaction();
    //   return newUser;
    // } catch (error) {
    //   await queryRunner.rollbackTransaction();
    //   this.logger.error("updateGeneralInfo=>",error);
    //   throw error;
    // } finally {
    //   await queryRunner.release();
    // }
  }
  async getVehicleDetails(id: number): Promise<VehicleDetailInfoDto> {
    try {
      const entity = await this.vehicleRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :vehicleId`, { vehicleId: id })
        .andWhere(`${this.alias}.IsDelete= :deleted`, { deleted: 0 })
        .getOne();
      const vehicle: VehicleDetailInfoDto = {
        id: entity.id,
        acc: entity.acc,
        arm: entity.arm,
        deviceCompany: entity.deviceCompany,
        gprsInterval: entity.gprsInterval,
        gprsStopInterval: entity.gprsStopInterval,
        heartbeatInterval: entity.heartbeatInterval,
        maxSpeed: entity.maxSpeed,
        odoMeter: entity.odoMeter,
        sleepMode: entity.sleepMode,
        vehicleName: entity.name,
      };
      this.logger.log('vehicle:', JSON.stringify(vehicle));
      return vehicle;
    } catch (error) {
      return error;
    }
  }
  async updateVehicleDetails(
    dto: VehicleGeneralInfoDto,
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
      const vehicle = await runner.manager.findOne(Tblvehicle, {
        where: { id: dto.id },
      });
      if (!vehicle) {
        throw new NotFoundException(`Vehicle  with id ${dto.id} not found`);
      }
      const updator = await runner.manager.findOne(Tbluserinformation, {
        where: { id: userId },
      });
      Object.keys(dto).forEach((key) => {
        if (dto[key] !== undefined) {
          vehicle[key] = dto[key];
        }
      });
      const updatedVehicle = await runner.manager.save<Tblvehicle>(vehicle);
      if (!updatedVehicle) {
        return { success: false, message: 'error updating vehicle details' };
      }
      const auditLog: TblAuditLog = {
        createdby: updator.username,
        createddate: new Date(),
        type: 'Update Vehicle Details',
        message: `vehicle id: ${vehicle.id} device: ${vehicle.deviceId} `,
      };
      const result = await this.auditLogService.create(auditLog, runner);
      if (!result.success) {
        return { success: result.success, message: result.error.message };
      }
      if (ownTransaction) await runner.commitTransaction();
      return this.getVehicleDetails(vehicle.id);
    } catch (error) {
      if (ownTransaction) await runner.rollbackTransaction();
      this.logger.error('updateVehicleDetails=>', error);
      throw error;
    } finally {
      if (ownTransaction) await runner.release();
    }
  }
  async updateVehicleRenewalDate(
    dto: VehicleRenewalDto,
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
      const vehicle = await runner.manager.findOne(Tblvehicle, {
        where: { id: dto.id, isDelete: false },
      });
      if (!vehicle) {
        throw new NotFoundException(`Vehicle  with id ${dto.id} not found`);
      }
      const updator = await runner.manager.findOne(Tbluserinformation, {
        where: { id: userId },
      });
      vehicle.renewaldate = dto.renewaldateNew;
      vehicle.modifiedBy = updator.email;
      vehicle.modifiedDate = new Date();
      const updatedVehicle = await runner.manager.save<Tblvehicle>(vehicle);
      if (!updatedVehicle) {
        return { success: false, message: 'error updating vehicle renewal' };
      }
      const licenceAssigned = await runner.manager.findOne(Tbllicencemanager, {
        where: [
          {
            deviceId: vehicle.deviceId,
            isDeleted: false,
            idApp: vehicle.idApp,
          },
        ],
      });
      if (!licenceAssigned) {
        throw new ConflictException(
          `unable to find licence for device ${vehicle.deviceId}`
        );
      }
      licenceAssigned.expiryDate = dto.renewaldateNew;
      licenceAssigned.modifiedDate = new Date();
      const updatedLicence = await runner.manager.save<Tbllicencemanager>(
        licenceAssigned
      );
      if (!updatedLicence) {
        return {
          success: false,
          message: 'error updating licence expiry date',
        };
      }
      const auditLog: TblAuditLog = {
        createdby: updator.username,
        createddate: new Date(),
        type: 'Update Vehicle Renewal Date',
        message: `vehicle id: ${vehicle.id} device: ${vehicle.deviceId} to ${dto.renewaldateNew}`,
      };
      const result = await this.auditLogService.create(auditLog, runner);
      if (!result.success) {
        return { success: result.success, message: result.error.message };
      }
      if (ownTransaction) await runner.commitTransaction();
      return this.getOne({ id: vehicle.id });
    } catch (error) {
      if (ownTransaction) await runner.rollbackTransaction();
      this.logger.error('updateVehicleDetails=>', error);
      throw error;
    } finally {
      if (ownTransaction) await runner.release();
    }
  }
  async deleteVehicle(
    deletedByID: number,
    deletedVehicleID: number,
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
      const vehicleToDelete = await runner.manager.findOne(Tblvehicle, {
        where: [{ id: deletedVehicleID }],
      });
      if (!vehicleToDelete) {
        return {
          success: false,
          message: 'Could not locate Vehicle to be deleted',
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
      vehicleToDelete.isDelete = true;
      const updatedVehicle = await runner.manager.save<Tblvehicle>(
        vehicleToDelete
      );
      if (!updatedVehicle) {
        return { success: false, message: 'error deleteing vehicle' };
      }
      const auditLog: TblAuditLog = {
        createdby: userDeleting.username,
        createddate: new Date(),
        type: 'Delete Vehicle',
        message: `Delete vehicle id: ${vehicleToDelete.id} device: ${vehicleToDelete.deviceId} `,
      };
      const result = await this.auditLogService.create(auditLog, runner);
      if (!result.success) {
        return { success: result.success, message: result.error.message };
      }
      if (ownTransaction) await runner.commitTransaction();
      return { success: true, message: 'Delete vehicle success' };
    } catch (error) {
      console.log('error in userService: ', error.message);
      if (ownTransaction) await runner.rollbackTransaction();
      return { success: false, message: 'Delete vehicle failed', error: error };
    } finally {
      if (ownTransaction) await runner.release();
    }
  }
  async getAllVehicleExpireByUser(idUser: number): Promise<any[]> {
    const vehicles = await this.vehicleRepository
      .createQueryBuilder(this.alias)
      .leftJoinAndSelect(`${this.alias}.user`, 'user')
      .leftJoinAndSelect(`${this.alias}.device`, 'device')
      .innerJoinAndSelect('device.licences', 'licenceManager')
      .leftJoinAndSelect(`${this.alias}.vehicleType`, 'vehicleType')
      .where(`${this.alias}.iduser = :idUser`, { idUser })
      .andWhere(`${this.alias}.isDelete = :isDelete`, { isDelete: 0 })
      .getMany();
    console.log('vehicles: ', vehicles);
    return vehicles;
  }
  //#region MANAGE EXCEL IMPORT EXPORT
  async generateVehiclesExcelFile(filtersJson?: string): Promise<string> {
    try {
      const queryBuilder = await this.vehicleRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.IsDelete= :deleted`, { deleted: 0 })
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(`${this.alias}.group`, 'group')
        .leftJoinAndSelect(`${this.alias}.user`, 'user')
        .leftJoinAndSelect(`${this.alias}.device`, 'device')
        .leftJoinAndSelect(`device.licences`, 'licences')
        .leftJoinAndSelect(`device.simDetail`, 'simDetail')
        .leftJoinAndSelect(`simDetail.telCo`, 'telCo')
        .leftJoinAndSelect(`${this.alias}.vehicleType`, 'vehicleType')
        .orderBy(`${this.alias}.createdDate`, 'DESC');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);
      const total = await queryBuilder.getCount();
      const result = await queryBuilder.getMany();

      const vehicles: VehicleInfoExcelDataDto[] = result.map((entity) => ({
        id: entity.id,
        user: entity.user?.email,
        vehicle: entity.name,
        device: entity.device?.imei,
        deviceType: entity.deviceType,
        sim: entity.device?.simDetail?.serialNum,
        group: entity.group?.groupName,
        activationDate: entity?.device?.licences[0]?.createdDate,
        renewaldate: entity.renewaldate,
        handshakDatetime: entity.handshakDatetime
          ? entity.handshakDatetime?.toLocaleString()
          : '',
        isOnline: entity.isOnline,
      }));
      const worksheet = XLSX.utils.json_to_sheet(vehicles);
      this.autoFitColumns(worksheet, vehicles);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'vehicles');
      const directoryPath = join(__dirname, 'downloads');
      const filePath = join(directoryPath, generateRandomFileName('xlsx'));
      const fs = require('fs');
      if (!fs.existsSync(directoryPath)) {
        fs.mkdirSync(directoryPath);
      }
      XLSX.writeFile(workbook, filePath);
      return filePath;
    } catch (error) {
      this.logger.error('generateExcelFile=>', error);
      throw new Error('Failed to generate Excel file for vehicles');
    }
  }
  // async importAssignSalesAgentExcelFile(file: Express.Multer.File,idApp:number): Promise<UploadResponseResultDto> {
  //   const excelColumns = ['IMEI', 'AssignToUser'];
  //   const workbook = XLSX.read(file.buffer, { type: 'buffer' });
  //     const sheetName = workbook.SheetNames[0];
  //     const data: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 });
  //     if (data.length === 0) {
  //       throw new Error('The Excel file is empty');
  //     }
  //     const headers = data[0] as string[];
  //     const missingColumns = excelColumns.filter((col) => !headers.includes(col));
  //     if (missingColumns.length > 0) {
  //       throw new Error(`The uploaded file is missing the following required columns: ${missingColumns.join(', ')}`,);
  //     }
  //     const dataWithoutHeaders = data.slice(1);

  //     const deviceSalesAgents : UploadDeviceSalesAgentDto[] = dataWithoutHeaders.map((row) => ({
  //       imei: row[0].toString(),
  //       email: row[1].toString(),
  //       idApp: idApp
  //     }));
  //     if (deviceSalesAgents.length === 0) {
  //       throw new Error('No data found to import.');
  //     }
  //     return this.updateAssignSalesAgentData(deviceSalesAgents);
  // }
  // private async updateAssignSalesAgentData(data: UploadDeviceSalesAgentDto[]): Promise<UploadResponseResultDto> {
  //   const errors: { imei?: string; email?: string; error?: string }[] = [];
  //   let successCount=0;
  //   const updateDevices: Tblgpsdevice[] = [];
  //   const updateDeviceAgentRetailer: Tbldeviceagentretailer[] = [];
  //   const insertDeviceAgentRetailer: Tbldeviceagentretailer[] = [];
  //   const queryRunner = this.dataSource.createQueryRunner();
  //   await queryRunner.connect();
  //   await queryRunner.startTransaction();
  //   try {
  //     const appExists= await queryRunner.manager.findOne(Tblgpsdevice, { where: { id : data[0].idApp } });
  //     if (!appExists) {
  //       return { success: 0, failed: 0, errors:['Invalid App.'], };
  //     }
  //     for (const row of data) {
  //       if (!row.imei || !row.email) {
  //         errors.push({ imei: row.imei,email: row.email, error: 'Invalid input data'}); continue;
  //       }
  //       const userExists = await queryRunner.manager.findOne(Tbluserinformation, { where: { email: row.email, idApp: row.idApp } });
  //       const deviceExists = await queryRunner.manager.findOne(Tblgpsdevice, { where: { imei : row.imei, idApp: row.idApp } });
  //       if (!userExists) {
  //         errors.push({ imei : row.imei, email : row.email, error: `Sales Agent does not exist or not belonging to ${appExists?.appName}`}); continue;
  //       }
  //       if (!deviceExists) {
  //         errors.push({ imei : row.imei, email : row.email, error: `Device does not exist or not belonging to ${appExists?.appName}`}); continue;
  //       }
  //       if(userExists && deviceExists){
  //         deviceExists.idSalesAgent = userExists.id;
  //         updateDevices.push(deviceExists);
  //         const agentRetailerExists = await queryRunner.manager.findOne(Tbldeviceagentretailer, { where: { deviceId: deviceExists.deviceId} });
  //         if(agentRetailerExists){
  //           agentRetailerExists.agentId = userExists.id;
  //           updateDeviceAgentRetailer.push(agentRetailerExists);
  //         }
  //         else
  //         {
  //           const newRecord = queryRunner.manager.create(Tbldeviceagentretailer, { deviceId: deviceExists.deviceId, agentId: userExists.id, createdDatetime: new Date(), });
  //           insertDeviceAgentRetailer.push(newRecord);
  //         }
  //       }
  //     }
  //     if (updateDevices.length > 0) {
  //       const updatedDevices= await Promise.all( updateDevices.map(({ deviceId, idSalesAgent }) => queryRunner.manager.update(Tblgpsdevice,{ deviceId },{ idSalesAgent })));
  //       successCount = updatedDevices.length;
  //     }
  //     if (updateDeviceAgentRetailer.length > 0) {
  //       const updatedAgentRetailer = await queryRunner.manager.save<Tbldeviceagentretailer>(updateDeviceAgentRetailer);
  //       successCount += updatedAgentRetailer.length;
  //     }
  //     if(insertDeviceAgentRetailer.length>0){
  //       const insertedAgentRetailer = await queryRunner.manager.save<Tbldeviceagentretailer>(insertDeviceAgentRetailer);
  //       successCount += insertedAgentRetailer.length;
  //     }
  //     await queryRunner.commitTransaction();

  //   } catch (error) {
  //     await queryRunner.rollbackTransaction();
  //     throw new Error('Failed to import data: ' + error.message);
  //   } finally {
  //     await queryRunner.release();
  //   }
  //   return {
  //     success: successCount,
  //     failed: errors.length,
  //     errors,
  //   };
  // }
  //#endregion
}
