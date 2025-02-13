import { ConflictException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { GenericQueryService } from "../../services/generic-query.service";
import { Tblappinfo, Tbldeviceagentretailer, Tblgpsdevice, Tbllicencemanager } from "@bugz-mono/shared-database";
import { AppInfoSummaryDto, AppLoginSelectDto, AssignDeviceDto, GetByIdDto, SingleResponseDto, UpdateAppInfoDto, UrlAppInfoDto } from "@bugz-mono/shared-dtos";
import { DataSource, In, QueryRunner, Repository, SelectQueryBuilder } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { FilterCriteria, LicenceExcelInfoDto, LicenceInfoDto, PropertyFilter } from "@bugz-mono/shared-dtos";
import { Pagination, SortCriteria } from "@bugz-mono/shared-interfaces";
import * as XLSX from 'xlsx';
import { join } from 'path';
import { generateRandomFileName } from "../../services/utilities";
import { plainToInstance } from "class-transformer";

@Injectable()
export class AssignService extends GenericQueryService<Tblgpsdevice>{
  private readonly logger = new Logger(AssignService.name);
  private alias='tblappinfo';
  excelColumns = ['IMEI', 'SIMSerialnumber', 'SIMPhoneno', 'Version'];

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblgpsdevice) private readonly deviceRepository: Repository<Tblgpsdevice>,
    )  {
    super(deviceRepository);
  }

  async assignSalesAgent(dto: AssignDeviceDto): Promise<any> {
    const idsArray = dto.deviceIds.split(',').map(id => id.trim());
    if (!idsArray.length) {
      throw new Error('No valid device IDs provided');
    }
    const devices = await this.deviceRepository.find({ where: { deviceId: In(idsArray) } });
    if (devices.length !== idsArray.length) {
      throw new NotFoundException('Some devices were not found');
    }
    const result=await this.deviceRepository.update({ deviceId: In(idsArray) }, {idSalesAgent: dto.entityId });
    return result;

  }

  async assignDistributor(dto: AssignDeviceDto): Promise<any> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const idsArray = dto.deviceIds.split(',').map(id => id.trim());
      if (!idsArray.length) {
        throw new Error('No valid device IDs provided');
      }
      const repository = queryRunner.manager.getRepository(Tbldeviceagentretailer);
      const existingDevices = await queryRunner.manager.find(Tbldeviceagentretailer,{ where: { deviceId: In(idsArray) },});
      const existingDeviceIds = existingDevices.map(device => device.deviceId);
      const missingDeviceIds = idsArray.filter(id => !existingDeviceIds.includes(id));
      if (existingDeviceIds.length > 0) {
        await queryRunner.manager.update( 
          Tbldeviceagentretailer,
          { deviceId: In(existingDeviceIds) }, { idDistributor: dto.entityId }
        );
      }
      if (missingDeviceIds.length > 0) {
        const newDevices = missingDeviceIds.map(deviceId => ({
            deviceId,
            idDistributor: dto.entityId,
            createdDatetime: new Date(),
        }));
        await queryRunner.manager.createQueryBuilder().insert().into(Tbldeviceagentretailer).values(newDevices).execute();
      }
      await queryRunner.commitTransaction();
      return {
        success: true, 
        message: `Distributor assigned to ${ idsArray.length} devices successfully`,
      };

    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new Error(`Transaction failed: ${error.message}`);
    }
    
  }

  async assignAgentRetailer(dto: AssignDeviceDto): Promise<any> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const idsArray = dto.deviceIds.split(',').map(id => id.trim());
      if (!idsArray.length) {
        throw new Error('No valid device IDs provided');
      }
      const repository = queryRunner.manager.getRepository(Tbldeviceagentretailer);
      const existingDevices = await queryRunner.manager.find(Tbldeviceagentretailer,{ where: { deviceId: In(idsArray) },});
      const existingDeviceIds = existingDevices.map(device => device.deviceId);
      const missingDeviceIds = idsArray.filter(id => !existingDeviceIds.includes(id));
      if (existingDeviceIds.length > 0) {
        await queryRunner.manager.update( 
          Tbldeviceagentretailer,
          { deviceId: In(existingDeviceIds) }, { retailerId: dto.entityId }
        );
      }
      if (missingDeviceIds.length > 0) {
        const newDevices = missingDeviceIds.map(deviceId => ({
            deviceId,
            retailerId: dto.entityId,
            createdDatetime: new Date(),
        }));
        await queryRunner.manager.createQueryBuilder().insert().into(Tbldeviceagentretailer).values(newDevices).execute();
      }
      await queryRunner.commitTransaction();
      return {
        success: true, 
        message: `Retailer assigned to ${ idsArray.length} devices successfully`,
      };

    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new Error(`Transaction failed: ${error.message}`);
    }
    
  }
  

}

// if (devices.length !== idsArray.length) {
//   throw new NotFoundException('Some devices were not found');
// }