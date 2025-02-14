import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { GenericQueryService } from "../../services/generic-query.service";
import { Tbldeviceagentretailer, Tblgpsdevice, Tbluserinformation } from "@bugz-mono/shared-database";
import {  AssignDeviceDto, UploadDeviceSalesAgentDto, UploadResponseResultDto,  } from "@bugz-mono/shared-dtos";
import { DataSource, In, QueryRunner, Repository, } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { FilterCriteria,} from "@bugz-mono/shared-dtos";
import * as XLSX from 'xlsx';
import { join } from 'path';
import { generateRandomFileName } from "../../services/utilities";


@Injectable()
export class AssignService extends GenericQueryService<Tblgpsdevice>{
  private readonly logger = new Logger(AssignService.name);
  private alias='tblappinfo';
  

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
  async generateAssignedSalesAgentExcelFile(filtersJson?: string,): Promise<string> {
    try {
      this.alias="tblgpsdevice";
      const queryBuilder = await this.dataSource.createQueryBuilder( Tblgpsdevice, this.alias)
        .leftJoinAndSelect(`${this.alias}.app`, "app")
        .leftJoinAndSelect(`${this.alias}.salesAgent`, "salesAgent")
        .orderBy(`${this.alias}.createdDate`,'DESC');
  
      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      const total = await queryBuilder.getCount(); 
      const result= await queryBuilder.getMany();
      
      const devicesDto = result.map((device) => ({
        device: device.deviceId,
        SalesAgent: device.salesAgent?.email,
        appName: device.app?.appName
      }));
      const worksheet = XLSX.utils.json_to_sheet(devicesDto);
      this.autoFitColumns(worksheet, devicesDto);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'DevicesSalesAgent');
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
      throw new Error('Failed to generate Excel file for sales Agent');
    }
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
  async generateAssignedDistributorExcelFile(filtersJson?: string,): Promise<string> {
    try {
      this.alias="tblgpsdevice";
      const queryBuilder = await this.dataSource.createQueryBuilder( Tblgpsdevice, this.alias)
        .leftJoinAndSelect(`${this.alias}.app`, "app")
        .leftJoinAndSelect(`${this.alias}.agentRetailerDistributor`, "agentRetailerDistributor")
        .leftJoinAndSelect(`agentRetailerDistributor.distributor`, "distributor")
        .orderBy(`${this.alias}.createdDate`,'DESC');
  
      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      const total = await queryBuilder.getCount(); 
      const result= await queryBuilder.getMany();
      
      const devicesDto = result.map((device) => ({
        device: device.deviceId,
        Distributor: device.agentRetailerDistributor?.distributor?.email,
        appName: device.app?.appName
      }));
      const worksheet = XLSX.utils.json_to_sheet(devicesDto);
      this.autoFitColumns(worksheet, devicesDto);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'DistributorwiseDevices');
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
      throw new Error('Failed to generate Excel file for distributor');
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
  async generateAssignedAgentRetailerExcelFile(filtersJson?: string,): Promise<string> {
    try {
      this.alias="tblgpsdevice";
      const queryBuilder = await this.dataSource.createQueryBuilder( Tblgpsdevice, this.alias)
        .leftJoinAndSelect(`${this.alias}.app`, "app")
        .leftJoinAndSelect(`${this.alias}.salesAgent`, "salesAgent")
        .leftJoinAndSelect(`${this.alias}.agentRetailerDistributor`, "agentRetailerDistributor")
        .leftJoinAndSelect(`agentRetailerDistributor.retailer`, "retailer")
        .orderBy(`${this.alias}.createdDate`,'DESC');
  
      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      const total = await queryBuilder.getCount(); 
      const result= await queryBuilder.getMany();
      
      const devicesDto = result.map((device) => ({
        device: device.deviceId,
        SalesAgent: device.salesAgent?.email,
        Retailer: device.agentRetailerDistributor?.retailer?.email,
        appName: device.app?.appName
      }));
      const worksheet = XLSX.utils.json_to_sheet(devicesDto);
      this.autoFitColumns(worksheet, devicesDto);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'AgentRetailerwiseDevices');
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
      throw new Error('Failed to generate Excel file');
    }
  }

  async importAssignSalesAgentExcelFile(file: Express.Multer.File,): Promise<UploadResponseResultDto> {
    const excelColumns = ['IMEI', 'AssignToUser'];  
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const data: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 });
      if (data.length === 0) {
        throw new Error('The Excel file is empty');
      }
      const headers = data[0] as string[];
      const missingColumns = excelColumns.filter((col) => !headers.includes(col));
      if (missingColumns.length > 0) {
        throw new Error(`The uploaded file is missing the following required columns: ${missingColumns.join(', ')}`,);
      }
      const dataWithoutHeaders = data.slice(1);
      const deviceSalesAgents : UploadDeviceSalesAgentDto[] = dataWithoutHeaders.map((row) => ({
        imei: row[0].toString(),
        email: row[0].toString(),
      }));
      return this.importAssignSalesAgentData(deviceSalesAgents);
  }
  private async importAssignSalesAgentData(data: UploadDeviceSalesAgentDto[]): Promise<UploadResponseResultDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const errors: { imei: string; email: string; error: string }[] = [];
    const validDevices: Tblgpsdevice[] = [];
    try {
      for (const row of data) {
        if (!row.imei || !row.email) {
          errors.push({ imei: row.imei,email: row.email, error: 'Invalid input data'}); continue;
        }
        const deviceExists = await queryRunner.manager.findOne(Tblgpsdevice, { where: { imei : row.imei } });
        const userExists = await queryRunner.manager.findOne(Tbluserinformation, { where: { email: row.email } });
        if (!deviceExists) {
          errors.push({ imei: row.imei,email: row.email, error: 'Device does not exist' }); continue;
        }
        if (!userExists) {
          errors.push({ imei : row.imei, email : row.email, error: 'Sales Agent does not exist' });  continue;
        }
        deviceExists.idSalesAgent = userExists.id;
        validDevices.push(deviceExists);
      }
      if (validDevices.length > 0) {
        await Promise.all( validDevices.map(({ deviceId, idSalesAgent }) => queryRunner.manager.update(Tblgpsdevice,{ deviceId },{ idSalesAgent })));
        await queryRunner.commitTransaction();  
      }
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new Error('Failed to import data: ' + error.message);
    } finally {
      await queryRunner.release();
    }

    return {
      success: validDevices.length,
      failed: errors.length,
      errors,
    };
  }



}
