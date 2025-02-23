/* eslint-disable @typescript-eslint/no-explicit-any */
import { Response } from 'express'
import { Tblappinfo, Tblcountrymgmt, Tblgpsdevice, Tblsimdetails, } from '@bugz-mono/shared-database';
import { AddEditDeviceDto, FilterCriteria, GetByIdDto, UploadDeviceDto, UploadResponseResultDto, } from '@bugz-mono/shared-dtos';
import { BadRequestException, ConflictException, Injectable,  InternalServerErrorException,  Logger, NotFoundException, } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { JoinCriteria, Pagination } from '@bugz-mono/shared-interfaces';
import { SimDetailService } from '../simDetail/simDetail.service';
import { CountriesService } from '../countries/countries.service';
import * as XLSX from 'xlsx';
import { join } from 'path';
import { DuplicateValueException } from '../../exceptions/duplicate-value.exception';
import { generateRandomFileName } from '../../services/utilities';

@Injectable()
export class GpsDevicesService extends GenericQueryService<Tblgpsdevice>{
  private readonly logger = new Logger(GpsDevicesService.name);
  private alias='tblgpsdevice';
  excelColumns = ['IMEI', 'SIMSerialnumber', 'SIMPhoneno', 'Version'];

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblgpsdevice) private readonly deviceRepository: Repository<Tblgpsdevice>,
    private readonly simDetailService: SimDetailService,
    private readonly countryService: CountriesService,)  {
    super(deviceRepository);
    
  }
  async getData(){
    return await { message: 'Hello from Devices API' };
  }
  async getOne(dto:GetByIdDto): Promise<Tblgpsdevice> {
    try {
      return await this.deviceRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :deviceId`, { deviceId: dto.id })
      .leftJoinAndSelect(`${this.alias}.telCo`, "telCo")
      .leftJoinAndSelect(`${this.alias}.country`, "country")
      .leftJoinAndSelect(`${this.alias}.simDetail`, "simDetail")
      .getOne();  
    } catch (error) {
      this.logger.error("getOne=>",error);
    }
  }
  async getAll(filtersJson?: string,paginationJson?: string, joinsJson?: string): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = await this.deviceRepository.createQueryBuilder(this.alias)
      .leftJoinAndSelect(`${this.alias}.app`, "app")
      .leftJoinAndSelect(`${this.alias}.salesAgent`, "salesAgent")
      .leftJoinAndSelect(`${this.alias}.agentRetailerDistributor`, "agentRetailerDistributor")
      .leftJoinAndSelect(`${this.alias}.telCo`, "telCo")
      .leftJoinAndSelect(`${this.alias}.country`, "country")
      .leftJoinAndSelect(`${this.alias}.simDetail`, "simDetail")
      .orderBy(`${this.alias}.createdDate`,'DESC');

      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);

      const total = await queryBuilder.getCount(); 
      
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:20};
      this.applyPagination(queryBuilder,pagination);

      const joins: JoinCriteria[] = joinsJson ? JSON.parse(joinsJson) : [];
      this.applyJoins(queryBuilder, joins);
      const result= await queryBuilder.getMany();

      // const devices = await this.deviceRepository.find({
      //   where: { id: In(result.map((entity) => entity.id)) },
      //   relations: ['telCo','country','simDetail'],
      // });
      return {result, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getList(idApp?:number): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = this.deviceRepository.createQueryBuilder(this.alias)
      .orderBy(`${this.alias}.imei`, "ASC") ;
      if(idApp){
        queryBuilder.andWhere(`${this.alias}.idApp= :idApp`, { idApp: idApp})
      }
      const total = await queryBuilder.getCount(); 
      const result= await queryBuilder.getMany();
      const devices = result.map(entity => {
        return {
          id: entity.id,
          name: entity.imei,
          tag: entity.deviceId
        };
      });
      return {result:devices, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getAllWithSalesAgents(filtersJson?: string,paginationJson?: string, joinsJson?: string): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = await this.deviceRepository.createQueryBuilder(this.alias)
      .leftJoinAndSelect(`${this.alias}.app`, "app")
      .leftJoinAndSelect(`${this.alias}.salesAgent`, "salesAgent")
      .leftJoinAndSelect(`${this.alias}.agentRetailerDistributor`, "agentRetailerDistributor")
      .leftJoinAndSelect(`${this.alias}.telCo`, "telCo")
      .leftJoinAndSelect(`${this.alias}.country`, "country")
      .leftJoinAndSelect(`${this.alias}.simDetail`, "simDetail");

      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);

      const total = await queryBuilder.getCount(); 
      
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:20};
      this.applyPagination(queryBuilder,pagination);

      const joins: JoinCriteria[] = joinsJson ? JSON.parse(joinsJson) : [];
      this.applyJoins(queryBuilder, joins);
      const result= await queryBuilder.getMany();

      // const devices = await this.deviceRepository.find({
      //   where: { id: In(result.map((entity) => entity.id)) },
      //   relations: ['telCo','country','simDetail'],
      // });
      return {result, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getAllWithSalesAgentRetailerDistributors(filtersJson?: string,paginationJson?: string, joinsJson?: string): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = await this.deviceRepository.createQueryBuilder(this.alias)
      .leftJoinAndSelect(`${this.alias}.app`, "app")
      .leftJoinAndSelect(`${this.alias}.salesAgent`, "salesAgent")
      .leftJoinAndSelect(`${this.alias}.agentRetailerDistributor`, "agentRetailerDistributor")
      .leftJoinAndSelect(`agentRetailerDistributor.agent`, "agent")
      .leftJoinAndSelect(`agentRetailerDistributor.retailer`, "retailer")
      .leftJoinAndSelect(`agentRetailerDistributor.distributor`, "distributor")
      .leftJoinAndSelect(`${this.alias}.telCo`, "telCo")
      .leftJoinAndSelect(`${this.alias}.country`, "country")
      .leftJoinAndSelect(`${this.alias}.simDetail`, "simDetail")
      .orderBy(`${this.alias}.createdDate`,'DESC');

      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);

      const total = await queryBuilder.getCount(); 
      
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:20};
      this.applyPagination(queryBuilder,pagination);

      const joins: JoinCriteria[] = joinsJson ? JSON.parse(joinsJson) : [];
      this.applyJoins(queryBuilder, joins);
      const result= await queryBuilder.getMany();
      return {result, total }
     
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }

  async getDeviceTypes(): Promise<any[]>{
    try {
      return await this.deviceRepository.createQueryBuilder(this.alias)
      .select(`DISTINCT ${this.alias}.type`, "type")
      .orderBy("type", "ASC") 
      .getRawMany();
    } catch (error) {
      this.logger.error('getDeviceTypes=>', error);
    }
  }
  async getDeviceStatuses(): Promise<any[]>{
    try {
      return await this.deviceRepository.createQueryBuilder(this.alias)
      .select(`DISTINCT ${this.alias}.status`, "status")
      .orderBy("status", "ASC") 
      .getRawMany();
      
    } catch (error) {
      this.logger.error('getDeviceStatuses=>', error);
    }
  }
  async createDevice(data: AddEditDeviceDto): Promise<Tblgpsdevice> {
    
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try { 
      const existingDevice = await queryRunner.manager.findOne(Tblgpsdevice, { where: [{ deviceId: data.deviceId }, { imei: data.imei } ] });
      if(existingDevice){
        throw new DuplicateValueException(`Device with deviceId ${data.deviceId} or IMEI ${data.imei} already exists.`);
      }
      const newDevice = await queryRunner.manager.create(Tblgpsdevice, data);
      newDevice.deviceId = data.deviceId;
      newDevice.imei=data.imei;
      newDevice.type= data.type;
      newDevice.status= data.status;
      newDevice.remark= data.remark;
      newDevice.createdDate= new Date();
      if(data.countryId){
        newDevice.country = await queryRunner.manager.findOne(Tblcountrymgmt, { where: { id: data.countryId } });
      }
      if(data.idApp){
        const app =await queryRunner.manager.findOne(Tblappinfo, { where: { id: data.idApp } });
        if(app){
          newDevice.idApp= app.id;
          newDevice.appName= app.appName;
        }
      }
      if(data.idSim){
        const sim=await queryRunner.manager.findOne(Tblsimdetails, { where: { id: data.idSim } });
        if(sim){
          newDevice.simNum= sim.serialNum;
          newDevice.simDetail =sim;
          newDevice.telCo= sim.telCompany;
        }
      }
      const createdDevice= await queryRunner.manager.save(newDevice);
      await queryRunner.commitTransaction();
      return createdDevice;

    } catch (error) {
      this.logger.error("createDevice=>",error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async updateDevice(id: number, data: AddEditDeviceDto): Promise<Tblgpsdevice> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try { 
      const device = await queryRunner.manager.findOne(Tblgpsdevice, { where: { id :id }, relations:['country','simDetail'] });
      if (!device) {
        throw new NotFoundException('Device not found');
      }
      if(device.country?.id !== data.countryId){
        device.country = await queryRunner.manager.findOne(Tblcountrymgmt, { where: { id: data.countryId } });
      }
      if(device.simDetail?.id !== data.idSim){
        device.simDetail=await queryRunner.manager.findOne(Tblsimdetails, { where: { id: data.idSim } });
      }
      device.type= data.type;
      device.status= data.status;
      device.remark= data.remark;
      await queryRunner.startTransaction();
      await queryRunner.manager.save(device);
      await queryRunner.commitTransaction();
      return device;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
      this.logger.error("updateDevice=>",error);
    } finally {
      await queryRunner.release();
    }
  }
  async getDeviceByID(dto:GetByIdDto ){
    const alias='tblgpsdevice';
      const result = await this.deviceRepository
      .createQueryBuilder(alias)
      .where(`${alias}.id= :deviceId`, { deviceId: dto.id })
      .leftJoinAndSelect(`${alias}.telCo`, "telCo")
      .leftJoinAndSelect(`${alias}.country`, "country")
      .leftJoinAndSelect(`${alias}.simDetail`, "simDetail")
      .getOne();
      this.logger.log('seperate :', result);
    
  }
  async generateDevicesExcelTemplate(res: Response){
    const worksheet = XLSX.utils.aoa_to_sheet([this.excelColumns]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'TrackersManagement_Template');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="TrackersManagement_Template.xlsx"');
    res.send(excelBuffer);

  }
  async generateDevicesExcelFile(filtersJson?: string,): Promise<string> {
    try {
      const queryBuilder = await this.deviceRepository.createQueryBuilder(this.alias)
        .leftJoinAndSelect(`${this.alias}.telCo`, "telCo")
        .leftJoinAndSelect(`${this.alias}.country`, "country")
        .leftJoinAndSelect(`${this.alias}.simDetail`, "simDetail");
      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      const gpsDevices= await queryBuilder.getMany();
      const devicesDto = gpsDevices.map((device) => ({
        deviceId: device.deviceId,
        Type: device.type,
        IMEI: device.imei,
        version: device.version,
        serialNum: device.simDetail?.serialNum,
        phoneNum: device.simDetail?.phoneNum,
        telCompany: device.telCo?.name,
        Country: device.country?.country,
        createdDate: device.createdDate,
        createdBy: device.createdBy,
        status: device.status,
        remark: device.remark,
      }));
      const worksheet = XLSX.utils.json_to_sheet(devicesDto);
      this.autoFitColumns(worksheet, devicesDto);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'GPS Devices');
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
  async importDevicesExcelFile(file: Express.Multer.File, deviceType: string, countryId: number,username:string): Promise<UploadResponseResultDto> {
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 });
    if (data.length === 0) {
      throw new Error('The Excel file is empty');
    }
    const headers = data[0] as string[];
    const missingColumns = this.excelColumns.filter((col) => !headers.includes(col));
    if (missingColumns.length > 0) {
      throw new Error(`The uploaded file is missing the following required columns: ${missingColumns.join(', ')}`,);
    }
    const dataWithoutHeaders = data.slice(1);
    const devices : UploadDeviceDto[] = dataWithoutHeaders.map((row) => ({
      imei: row[0].toString(),
      deviceID: row[0].toString(),
      simSerialNumber: row[1].toString(),
      simPhoneNo: row[2].toString(),
      version: row[3].toString(),
      deviceType: deviceType,
      countryId: Number(countryId),
      username: username
    }));
    return this.importData(devices);
  }
  private async importData(data: UploadDeviceDto[]): Promise<UploadResponseResultDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const errors: { imei: string; serialNum: string; error: string }[] = [];
    const validDevices: Tblgpsdevice[] = [];
    try {
      for (const row of data) {
        if (!row.simSerialNumber || !row.simPhoneNo) {
          errors.push({ imei: row.imei,serialNum: row.simSerialNumber, error: 'Invalid input data'}); continue;
        }
        const imeiExists = await queryRunner.manager.findOne(Tblgpsdevice, { where: { imei : row.imei } });
        const simExists = await queryRunner.manager.findOne(Tblsimdetails, { where: { serialNum: row.simSerialNumber } });
        if (imeiExists) {
          errors.push({ imei: row.imei,serialNum: row.simSerialNumber, error: 'IMEI already exists' }); continue;
        }
        if (!simExists) {
          errors.push({ imei : row.imei, serialNum : row.simSerialNumber, error: 'Serial number does not exist' });  continue;
        }
        const device =new Tblgpsdevice();
        device.imei= row.imei;
        device.deviceId= row.imei;
        device.simNum= row.simPhoneNo;
        device.type= row.deviceType;
        device.version=row.version;
        device.createdDate= new Date();
        device.createdBy= row.username;
        device.simDetail= simExists;
        
        if(row.countryId){
          device.country = await queryRunner.manager.findOne(Tblcountrymgmt, { where: { id: row.countryId } });
        }
        validDevices.push(device);
      }
      if (validDevices.length > 0) {
        await queryRunner.manager.createQueryBuilder().insert().into(Tblgpsdevice).values(validDevices).execute();
      }
      await queryRunner.commitTransaction();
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



