/* eslint-disable @typescript-eslint/no-explicit-any */

import { Tblgpsdevice, Tbluserinformation, Tblvehicle,Tblvehicletype } from '@bugz-mono/shared-database';
import {  FilterCriteria, GetByIdDto, SingleResponseDto, VehicleGeneralInfoDto, VehicleInfoDto, VehicleInfoExcelDataDto,  } from '@bugz-mono/shared-dtos';
import { ConflictException, Injectable, Logger, NotFoundException, } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { SimDetailService } from '../simDetail/simDetail.service';
import { CountriesService } from '../countries/countries.service';
import * as XLSX from 'xlsx';
import { join } from 'path';
import { generateRandomFileName, pick } from "../../services/utilities";

@Injectable()
export class VehiclesService extends GenericQueryService<Tblvehicle>{
  private readonly logger = new Logger(VehiclesService.name);
  private alias='tblvehicle';

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblvehicle) private readonly vehicleRepository: Repository<Tblvehicle>,
    private readonly simDetailService: SimDetailService,
    private readonly countryService: CountriesService,)  {
    super(vehicleRepository);
  }
  async getData(){
    return await { message: 'Hello from Vehicle API' };
  }
  async getOne(dto:GetByIdDto): Promise<Tblvehicle> {
    try {
      return await this.vehicleRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :vehicleId`, { vehicleId: dto.id })
      .leftJoinAndSelect(`${this.alias}.user`, "user")
      .leftJoinAndSelect(`${this.alias}.device`, "device")
      .leftJoinAndSelect(`${this.alias}.vehicleType`, "vehicleType")
      .getOne();  
    } catch (error) {
      this.logger.error("getOne=>",error);
    }
  }
  async getAll(filtersJson?: string,paginationJson?: string): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = await this.vehicleRepository.createQueryBuilder(this.alias)
        .where(`${this.alias}.IsDelete= :deleted`, { deleted: 0 })
        .leftJoinAndSelect(`${this.alias}.app`, "app")
        .leftJoinAndSelect(`${this.alias}.group`, "group")
        .leftJoinAndSelect(`${this.alias}.user`, "user")
        .leftJoinAndSelect(`${this.alias}.device`, "device")
        .leftJoinAndSelect(`device.licences`, "licences")
        .leftJoinAndSelect(`device.simDetail`, "simDetail")
        .leftJoinAndSelect(`simDetail.telCo`, "telCo")
        .leftJoinAndSelect(`${this.alias}.vehicleType`, "vehicleType")
        .orderBy(`${this.alias}.createdDate`, "DESC") ;


      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);

      const total = await queryBuilder.getCount(); 
      
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:10};
      this.applyPagination(queryBuilder,pagination);
      const result= await queryBuilder.getMany();
      const vehicles: VehicleInfoDto[] = await result.map(entity => {
        return {
          id: entity.id,
          vehicleName: entity.name,
          isOnline: entity.isOnline,
          user: { id: entity.user?.id, name: entity.user?.email, tag:entity.user?.profileName },
          device: { id: entity.device?.id, name: entity.device?.imei, tag:entity.device?.deviceId },
          deviceType: entity.device?.type,
          deviceCompany: entity.deviceCompany,
          activationDate: entity?.device.licences[0]?.createdDate,
          renewaldate: entity.renewaldate,
          handshakDatetime:entity.handshakDatetime,
          sim: { id: entity.device?.simDetail?.id, name: entity.device?.simDetail?.phoneNum, tag:entity.device?.simDetail?.statusColor },
          telCo: { id: entity.device?.simDetail?.telCo?.id, name: entity.device?.simDetail?.telCo?.name,},
          vehicleType: { id: entity.vehicleType?.id, name: entity.vehicleType?.type},
          group: { id: entity.group?.id, name: entity.group?.groupName},
        };
      });

      return { result: vehicles, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getGeneralInfo(dto: GetByIdDto): Promise<any> {
    try {
      const entity= await this.vehicleRepository.createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :vehicleId`, { vehicleId: dto.id })
        .leftJoinAndSelect(`${this.alias}.app`, "app")
        .leftJoinAndSelect(`${this.alias}.user`, "user")
        .leftJoinAndSelect(`${this.alias}.device`, "device")
        .leftJoinAndSelect(`${this.alias}.vehicleType`, "vehicleType")
        .getOne();
      const vehicle: VehicleGeneralInfoDto =  {
        id: entity.id,
        vehicleName:entity.name,
        vehicelTypeId: entity.vehicleType?.id,
        email: entity.user?.email,
        userId: entity.idUser,
        imei: entity.device?.imei,
        deviceId: entity.deviceId,
        idApp: entity.app?.id,
      };
      return vehicle;
    } catch (error) {
      return error;
    }
  }
  async getVehicleTypes(): Promise<Tblvehicletype[]>{
    try {
      return await this.dataSource.getRepository(Tblvehicletype).createQueryBuilder(this.alias)
      .getMany();  
    } catch (error) {
      this.logger.error("getVehicleTypes=>",error);
    }
  }
  async createGeneralInfo(dto: VehicleGeneralInfoDto, userId: number, queryRunner?: QueryRunner){
    const runner = queryRunner || this.dataSource.createQueryRunner();
    let ownTransaction = false;
    if (!queryRunner) {
      await runner.connect();
      await runner.startTransaction();
      ownTransaction = true;
    }
      try { 

        const user = await runner.manager.findOne(Tbluserinformation,{ where: [ { email: dto.email } ] });
        if (!user) {
          throw new NotFoundException(`User with email ${dto.email} not found`);
        }

        const device = await runner.manager.findOne(Tblgpsdevice,{ where: [ { imei: dto.imei } ] });
        if (!device) {
          throw new NotFoundException(`Device with imei ${dto.imei} not found`);
        }
        if( device.status === 'Spoil' || device.status === 'Terminate') {
          throw new ConflictException('Please contact admin. Device error: 1002');
        }
        const deviceInVehicle= await runner.manager.findOne(Tblvehicle,{ where: [ { deviceId: device.deviceId, isDelete: false } ] });
        if (deviceInVehicle) {
          throw new ConflictException(`imei ${dto.imei} already assigned to a vehicle`);
        }

        const vehicle = await runner.manager.createQueryBuilder(Tblvehicle, "vehicle")
            .where("LOWER(TRIM(vehicle.name)) = LOWER(TRIM(:vehicleName))", { vehicleName: dto.vehicleName })
            .getOne();
        if(vehicle){
          throw new ConflictException(`Vehicle already exists ${dto.vehicleName}`);
        }



        const creator = await runner.manager.findOne(Tbluserinformation, { where: { id: userId } });
        
        const newVehicle= runner.manager.create(Tblvehicle, dto);
        newVehicle.createdBy= creator.username;
        newVehicle.createdDate = new Date();
        newVehicle.isDelete=false;
        newVehicle.deviceCompany= device.company;
        newVehicle.deviceType= device.type;
        
        const newlyCreatedVehicle = await runner.manager.save(newVehicle);
        if (ownTransaction) await runner.commitTransaction();
        return newlyCreatedVehicle;
      } catch (error) {
        if (ownTransaction) await runner.rollbackTransaction();
        this.logger.error("createGeneralInfo=>",error);
        throw error;
      } finally {
        if (ownTransaction) await runner.release();
      }  
  }
  async updateGeneralInfo(dto:VehicleGeneralInfoDto){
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
  //#region MANAGE EXCEL IMPORT EXPORT
  async generateVehiclesExcelFile(filtersJson?: string,): Promise<string> {
    try {
        const queryBuilder = await this.vehicleRepository.createQueryBuilder(this.alias)
        .where(`${this.alias}.IsDelete= :deleted`, { deleted: 0 })
        .leftJoinAndSelect(`${this.alias}.app`, "app")
        .leftJoinAndSelect(`${this.alias}.group`, "group")
        .leftJoinAndSelect(`${this.alias}.user`, "user")
        .leftJoinAndSelect(`${this.alias}.device`, "device")
        .leftJoinAndSelect(`device.licences`, "licences")
        .leftJoinAndSelect(`device.simDetail`, "simDetail")
        .leftJoinAndSelect(`simDetail.telCo`, "telCo")
        .leftJoinAndSelect(`${this.alias}.vehicleType`, "vehicleType")
        .orderBy(`${this.alias}.createdDate`, "DESC") ;
  
      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      const total = await queryBuilder.getCount(); 
      const result= await queryBuilder.getMany();
      
      const vehicles: VehicleInfoExcelDataDto[] = result.map((entity) => ({
        id: entity.id,
        user: entity.user?.email,
        vehicle:entity.name,
        device: entity.device?.imei,
        deviceType: entity.deviceType,
        sim:entity.device?.simDetail?.serialNum,
        group:entity.group?.groupName,
        activationDate: entity?.device?.licences[0]?.createdDate,
        renewaldate:entity.renewaldate,
        handshakDatetime: (entity.handshakDatetime)? entity.handshakDatetime?.toLocaleString() : '',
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
      this.logger.error("generateExcelFile=>",error);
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



