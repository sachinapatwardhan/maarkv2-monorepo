/* eslint-disable @typescript-eslint/no-explicit-any */
import { Response } from 'express';
import {
  Tblappinfo,
  TblAuditLog,
  Tblcountrymgmt,
  Tblgpsdevice,
  Tblsimdetails,
  Tbluserinformation,
} from '@bugz-mono/shared-database';
import {
  AddEditDeviceDto,
  DeviceInfoDto,
  FilterCriteria,
  GetByIdDto,
  UploadDeviceDto,
  UploadResponseResultDto,
} from '@bugz-mono/shared-dtos';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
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
import { create } from 'domain';
import { AuditLogService } from '../auditLog/auditLog.service';
import { convertDateFormat } from '../../services/utilities';
@Injectable()
export class GpsDevicesService extends GenericQueryService<Tblgpsdevice> {
  private readonly logger = new Logger(GpsDevicesService.name);
  private alias = 'tblgpsdevice';
  excelColumns = ['IMEI', 'SIMSerialnumber', 'SIMPhoneno', 'Version'];

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblgpsdevice)
    private readonly deviceRepository: Repository<Tblgpsdevice>,
    private readonly auditLogService: AuditLogService
  ) {
    super(deviceRepository);
  }
  async getData() {
    return await { message: 'Hello from Devices API' };
  }
  async getOne(dto: GetByIdDto): Promise<Tblgpsdevice> {
    try {
      return await this.deviceRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :deviceId`, { deviceId: dto.id })
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(`${this.alias}.vehicle`, 'vehicle')
        .leftJoinAndSelect(`${this.alias}.salesAgent`, 'salesAgent')
        .leftJoinAndSelect(
          `${this.alias}.agentRetailerDistributor`,
          'agentRetailerDistributor'
        )
        .leftJoinAndSelect('agentRetailerDistributor.agent', 'agent')
        .leftJoinAndSelect('agentRetailerDistributor.retailer', 'retailer')
        .leftJoinAndSelect(
          'agentRetailerDistributor.distributor',
          'distributor'
        )
        .leftJoinAndSelect(`${this.alias}.simDetail`, 'simDetail')
        .leftJoinAndSelect(`simDetail.telCo`, 'telCo')
        .leftJoinAndSelect(`${this.alias}.licences`, 'licences')
        .getOne();
    } catch (error) {
      this.logger.error('getOne=>', error);
    }
  }
  async getAll(
    filtersJson?: string,
    paginationJson?: string,
    joinsJson?: string
  ): Promise<{ result: any[]; total: number }> {
    try {
      const queryBuilder = await this.deviceRepository
        .createQueryBuilder(this.alias)
        .leftJoinAndSelect(
          `${this.alias}.vehicle`,
          'vehicle',
          'vehicle.isDelete = :isDelete',
          { isDelete: 0 }
        )
        .leftJoinAndSelect(`vehicle.vehicleType`, 'vehicleType')
        .leftJoinAndSelect('vehicle.user', 'user')
        .leftJoinAndSelect(`${this.alias}.licences`, 'licences')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(`${this.alias}.salesAgent`, 'salesAgent')
        .leftJoinAndSelect(
          `${this.alias}.agentRetailerDistributor`,
          'agentRetailerDistributor'
        )
        .leftJoinAndSelect('agentRetailerDistributor.agent', 'agent')
        .leftJoinAndSelect('agentRetailerDistributor.retailer', 'retailer')
        .leftJoinAndSelect(
          'agentRetailerDistributor.distributor',
          'distributor'
        )
        .leftJoinAndSelect(`${this.alias}.simDetail`, 'simDetail')
        .leftJoinAndSelect(`simDetail.telCo`, 'telCo')
        .orderBy(`licences.createdDate`, 'DESC');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);

      const total = await queryBuilder.getCount();

      const pagination: Pagination = paginationJson
        ? JSON.parse(paginationJson)
        : { page: 1, limit: 20 };
      this.applyPagination(queryBuilder, pagination);

      const joins: JoinCriteria[] = joinsJson ? JSON.parse(joinsJson) : [];
      this.applyJoins(queryBuilder, joins);
      const result = await queryBuilder.getMany();
      const devices: DeviceInfoDto[] = await result.map((entity) => {
        const ard =
          entity.agentRetailerDistributor &&
          entity.agentRetailerDistributor.length > 0
            ? entity.agentRetailerDistributor[
                entity.agentRetailerDistributor.length - 1
              ]
            : undefined;
        return {
          id: entity.id,
          deviceId: entity.deviceId,
          imei: entity.imei,
          type: entity.type,
          company: entity.company,
          simNum: entity.simDetail?.phoneNum,
          country: entity.country,
          stateProvince: entity.stateProvince,
          city: entity.city,
          version: entity.version,
          createdBy: entity.createdBy,
          createdDate: entity.createdDate,
          remark: entity.remark,
          status: entity.status,
          isOnline: entity.vehicle?.isOnline,
          salesAgent: {
            id: entity.salesAgent?.id,
            name: entity.salesAgent?.email,
            tag: entity.salesAgent?.profileName,
          },
          distributor: {
            id: ard?.idDistributor,
            name: ard?.distributor?.email,
            tag: ard?.distributor?.profileName,
          },
          retailer: {
            id: ard?.retailerId,
            name: ard?.retailer?.email,
            tag: ard?.retailer?.profileName,
          },
          simDetails: {
            id: entity.simDetail?.id,
            name: entity.simDetail?.serialNum,
            tag: entity.simDetail?.statusColor,
          },
          vehicle: {
            id: entity.vehicle?.id,
            name: entity.vehicle?.name,
            tag: entity.vehicle?.statusColor,
          },
          licence: {
            id:
              entity.licences?.length > 0 ? entity.licences[0]?.id : undefined,
            name:
              entity.licences?.length > 0
                ? entity.licences[0]?.licenceType +
                  '(' +
                  entity.licences[0]?.licenceRenewalType +
                  ')'
                : undefined,
            tag:
              entity.licences?.length > 0
                ? entity.licences[0]?.statusColor
                : undefined,
          },
          user: {
            id: entity?.vehicle?.user?.id,
            name: entity?.vehicle?.user?.email,
            tag: entity?.vehicle?.user?.profileName,
          },
          activationDate:
            entity.licences?.length > 0
              ? entity.licences[0]?.createdDate
              : undefined,
          expiryDate:
            entity.licences?.length > 0
              ? entity.licences[0]?.expiryDate
              : undefined,
          licenceRenewalType:
            entity.licences?.length > 0
              ? entity.licences[0]?.licenceRenewalType
              : undefined,
          licenceType:
            entity.licences?.length > 0
              ? entity.licences[0]?.licenceType
              : undefined,
          vehicleType: entity?.vehicle?.vehicleType?.type,
          telCo: {
            id: entity?.simDetail?.telCo?.id,
            name: entity.simDetail?.telCo?.name,
          },
        };
      });
      return { result: devices, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getList(idApp?: number): Promise<{ result: any[]; total: number }> {
    try {
      const queryBuilder = this.deviceRepository
        .createQueryBuilder(this.alias)
        .orderBy(`${this.alias}.imei`, 'ASC');
      if (idApp) {
        queryBuilder.andWhere(`${this.alias}.idApp= :idApp`, { idApp: idApp });
      }
      const total = await queryBuilder.getCount();
      const result = await queryBuilder.getMany();
      const devices = result.map((entity) => {
        return {
          id: entity.id,
          name: entity.imei,
          tag: entity.deviceId,
        };
      });
      return { result: devices, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getAllWithSalesAgents(
    filtersJson?: string,
    paginationJson?: string,
    joinsJson?: string
  ): Promise<{ result: any[]; total: number }> {
    try {
      const queryBuilder = await this.deviceRepository
        .createQueryBuilder(this.alias)
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(`${this.alias}.salesAgent`, 'salesAgent')
        .leftJoinAndSelect(
          `${this.alias}.agentRetailerDistributor`,
          'agentRetailerDistributor'
        )
        .leftJoinAndSelect(`${this.alias}.country`, 'country')
        .leftJoinAndSelect(`${this.alias}.simDetail`, 'simDetail')
        .leftJoinAndSelect(`simDetail.telCo`, 'telCo');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);

      const total = await queryBuilder.getCount();

      const pagination: Pagination = paginationJson
        ? JSON.parse(paginationJson)
        : { page: 1, limit: 20 };
      this.applyPagination(queryBuilder, pagination);

      const joins: JoinCriteria[] = joinsJson ? JSON.parse(joinsJson) : [];
      this.applyJoins(queryBuilder, joins);
      const result = await queryBuilder.getMany();

      // const devices = await this.deviceRepository.find({
      //   where: { id: In(result.map((entity) => entity.id)) },
      //   relations: ['telCo','country','simDetail'],
      // });
      return { result, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }

  async getAllWithSalesAgentRetailerDistributors(
    filtersJson?: string,
    paginationJson?: string,
    joinsJson?: string
  ): Promise<{ result: any[]; total: number }> {
    try {
      const queryBuilder = await this.deviceRepository
        .createQueryBuilder(this.alias)
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(`${this.alias}.simDetail`, 'simDetail')
        .leftJoinAndSelect(`simDetail.telCo`, 'telCo')
        // join the OneToMany relation and its nested user relations
        .leftJoinAndSelect(`${this.alias}.agentRetailerDistributor`, 'ard')
        .leftJoinAndSelect('ard.agent', 'agent')
        .leftJoinAndSelect('ard.retailer', 'retailer')
        .leftJoinAndSelect('ard.distributor', 'distributor')
        // .leftJoinAndSelect(`${this.alias}.salesAgent`, 'salesAgent')
        // .leftJoinAndSelect(`${this.alias}.country`, 'country')

        .orderBy(`${this.alias}.createdDate`, 'DESC');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);

      const total = await queryBuilder.getCount();

      const pagination: Pagination = paginationJson
        ? JSON.parse(paginationJson)
        : { page: 1, limit: 20 };
      this.applyPagination(queryBuilder, pagination);

      const joins: JoinCriteria[] = joinsJson ? JSON.parse(joinsJson) : [];
      this.applyJoins(queryBuilder, joins);
      const result = await queryBuilder.getMany();
      const sql = await queryBuilder.getQueryAndParameters();
      this.logger.log('sql Query: ', sql);
      return { result, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getDeviceTypes(): Promise<any[]> {
    try {
      return await this.deviceRepository
        .createQueryBuilder(this.alias)
        .select(`DISTINCT ${this.alias}.type`, 'type')
        .orderBy('type', 'ASC')
        .getRawMany();
    } catch (error) {
      this.logger.error('getDeviceTypes=>', error);
    }
  }
  async getDeviceStatuses(): Promise<any[]> {
    try {
      return await this.deviceRepository
        .createQueryBuilder(this.alias)
        .select(`DISTINCT ${this.alias}.status`, 'status')
        .orderBy('status', 'ASC')
        .getRawMany();
    } catch (error) {
      this.logger.error('getDeviceStatuses=>', error);
    }
  }
  async createDevice(
    dto: AddEditDeviceDto,
    userId: number,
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
      const creator = await runner.manager.findOne(Tbluserinformation, {
        where: [{ id: userId }],
      });
      if (!creator) {
        return {
          success: false,
          message: 'Could not locate creator of Tracker',
        };
      }
      const existingDevice = await runner.manager.findOne(Tblgpsdevice, {
        where: [{ deviceId: dto.deviceId }, { idSim: dto.idSim }],
      });
      if (existingDevice) {
        if (existingDevice.idSim === dto.idSim) {
          throw new DuplicateValueException(
            `Sim already assign to other device. please, select other Sim...`
          );
        }
        if (existingDevice.deviceId === dto.deviceId) {
          throw new DuplicateValueException(`Tracker already exist...`);
        }
      }

      const newDevice = await runner.manager.create(Tblgpsdevice, dto);
      newDevice.createdDate = new Date();
      newDevice.createdBy = creator.username;
      const createdDevice = await runner.manager.save(newDevice);

      const auditLog: TblAuditLog = {
        createdby: creator.username,
        createddate: new Date(),
        type: 'SaveGPSDevice',
        message: `Create GPS Tracker id: ${createdDevice.id} device: ${createdDevice.deviceId} imei: ${createdDevice.imei}`,
      };
      const result = await this.auditLogService.create(auditLog, runner);
      if (!result.success) {
        return { success: result.success, message: result.error.message };
      }
      if (ownTransaction) await runner.commitTransaction();
      return createdDevice;
    } catch (error) {
      this.logger.error('createDevice=>', error);
      if (ownTransaction) await runner.rollbackTransaction();
      throw error;
    } finally {
      if (ownTransaction) await runner.release();
    }
  }
  async updateDevice(
    id: number,
    data: AddEditDeviceDto
  ): Promise<Tblgpsdevice> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      const device = await queryRunner.manager.findOne(Tblgpsdevice, {
        where: { id: id },
        relations: ['country', 'simDetail'],
      });
      if (!device) {
        throw new NotFoundException('Device not found');
      }
      if (device.simDetail?.id !== data.idSim) {
        device.simDetail = await queryRunner.manager.findOne(Tblsimdetails, {
          where: { id: data.idSim },
        });
      }
      device.type = data.type;
      device.status = data.status;
      device.remark = data.remark;
      await queryRunner.startTransaction();
      await queryRunner.manager.save(device);
      await queryRunner.commitTransaction();
      return device;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('updateDevice=>', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async getDeviceByID(dto: GetByIdDto) {
    const result = await this.deviceRepository
      .createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :deviceId`, { deviceId: dto.id })
      .leftJoinAndSelect(`${this.alias}.telCo`, 'telCo')
      .leftJoinAndSelect(`${this.alias}.country`, 'country')
      .leftJoinAndSelect(`${this.alias}.simDetail`, 'simDetail')
      .getOne();
    this.logger.log('seperate :', result);
  }
  async generateDevicesExcelTemplate(res: Response) {
    const worksheet = XLSX.utils.aoa_to_sheet([this.excelColumns]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'TrackersManagement_Template'
    );
    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'buffer',
    });
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="TrackersManagement_Template.xlsx"'
    );
    res.send(excelBuffer);
  }
  async generateDevicesExcelFile(filtersJson?: string): Promise<string> {
    try {
      const queryBuilder = await this.deviceRepository
        .createQueryBuilder(this.alias)
        .leftJoinAndSelect(`${this.alias}.telCo`, 'telCo')
        .leftJoinAndSelect(`${this.alias}.simDetail`, 'simDetail');
      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);
      const gpsDevices = await queryBuilder.getMany();
      const devicesDto = gpsDevices.map((device) => ({
        deviceId: device.deviceId,
        Type: device.type,
        IMEI: device.imei,
        version: device.version,
        serialNum: device.simDetail?.serialNum,
        phoneNum: device.simDetail?.phoneNum,
        telCompany: device.simDetail?.telCo?.name,
        Country: device.country,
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
      this.logger.error('generateExcelFile=>', error);
      throw new Error('Failed to generate Excel file');
    }
  }
  async importDevicesExcelFile(
    file: Express.Multer.File,
    deviceType: string,
    countryId: number,
    username: string
  ): Promise<UploadResponseResultDto> {
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
      header: 1,
    });
    if (data.length === 0) {
      throw new Error('The Excel file is empty');
    }
    const headers = data[0] as string[];
    const missingColumns = this.excelColumns.filter(
      (col) => !headers.includes(col)
    );
    if (missingColumns.length > 0) {
      throw new Error(
        `The uploaded file is missing the following required columns: ${missingColumns.join(
          ', '
        )}`
      );
    }
    const dataWithoutHeaders = data.slice(1);
    const devices: UploadDeviceDto[] = dataWithoutHeaders.map((row) => ({
      imei: row[0].toString(),
      deviceID: row[0].toString(),
      simSerialNumber: row[1].toString(),
      simPhoneNo: row[2].toString(),
      version: row[3].toString(),
      deviceType: deviceType,
      countryId: Number(countryId),
      username: username,
    }));
    return this.importData(devices);
  }
  private async importData(
    data: UploadDeviceDto[]
  ): Promise<UploadResponseResultDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const errors: { imei: string; serialNum: string; error: string }[] = [];
    const validDevices: Tblgpsdevice[] = [];
    try {
      for (const row of data) {
        if (!row.simSerialNumber || !row.simPhoneNo) {
          errors.push({
            imei: row.imei,
            serialNum: row.simSerialNumber,
            error: 'Invalid input data',
          });
          continue;
        }
        const imeiExists = await queryRunner.manager.findOne(Tblgpsdevice, {
          where: { imei: row.imei },
        });
        const simExists = await queryRunner.manager.findOne(Tblsimdetails, {
          where: { serialNum: row.simSerialNumber },
        });
        if (imeiExists) {
          errors.push({
            imei: row.imei,
            serialNum: row.simSerialNumber,
            error: 'IMEI already exists',
          });
          continue;
        }
        if (!simExists) {
          errors.push({
            imei: row.imei,
            serialNum: row.simSerialNumber,
            error: 'Serial number does not exist',
          });
          continue;
        }
        const device = new Tblgpsdevice();
        device.imei = row.imei;
        device.deviceId = row.imei;
        device.simNum = row.simPhoneNo;
        device.type = row.deviceType;
        device.version = row.version;
        device.createdDate = new Date();
        device.createdBy = row.username;
        device.simDetail = simExists;

        // if(row.countryId){
        //   device.country = await queryRunner.manager.findOne(Tblcountrymgmt, { where: { id: row.countryId } });
        // }
        validDevices.push(device);
      }
      if (validDevices.length > 0) {
        await queryRunner.manager
          .createQueryBuilder()
          .insert()
          .into(Tblgpsdevice)
          .values(validDevices)
          .execute();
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
  async attachSimToDevice(simSerial: string, deviceId: string) {
    const simAlreadyAttached = await this.deviceRepository
      .createQueryBuilder(this.alias)
      .innerJoin(`${this.alias}.simDetail`, 'simDetail')
      .where('simDetail.SerialNum = :serial', { serial: simSerial })
      .getOne();

    if (simAlreadyAttached) {
      return {
        success: false,
        message: 'This Sim already attached. try with different sim',
      };
    }

    const sim = await this.dataSource.getRepository(Tblsimdetails).findOne({
      where: { serialNum: simSerial },
    });

    if (!sim) {
      return {
        success: false,
        message:
          'This Sim not registered. Try with different sim or register from admin side.',
      };
    }

    // 3. Check if device exists
    const device = await this.deviceRepository.findOne({
      where: { deviceId: deviceId },
    });

    if (!device) {
      return {
        success: false,
        message:
          'This Device not registered. Try with different Device or register from admin side.',
      };
    }

    // 4. Attach SIM to device
    device.simNum = sim.serialNum;
    device.idSim = sim.id;
    await this.deviceRepository.save(device);

    return {
      success: true,
      message: 'Sim attach with device successfully.',
    };
  }
  async getFullSimSerialByDeviceId(deviceId: string) {
    const currentOffset = '+8:00';
    console.log('deviceID: ', deviceId);
    const queryBuilder = await this.deviceRepository
      .createQueryBuilder('tg')
      .select([
        'ts.SerialNum AS SerialNum',
        'ts.PhoneNum AS PhoneNum',
        'ts.Status AS SimStatus',
        'tg.Status AS DeviceStatus',
        'tsuVehicle.email AS VehicleUser',
        `CONVERT_TZ(tsuVehicle.LastLogin,'+00:00','${currentOffset}') AS LastLogin`,
        'tg.DeviceId AS DeviceId',
        'tg.Type AS Type',
        'tg.AppName AS AppName',
        'tc.Country AS Country',
        'IFNULL(tsu.email, tsu2.email) AS SalesAgent',
        'tsu1.email AS Distributor',
        `CONVERT_TZ(tl.ExpiryDate,'+00:00','${currentOffset}') AS ExpiryDate`,
        `CONVERT_TZ(tv.HandshakDatetime,'+00:00','${currentOffset}') AS LastHandshake`,
        `CONVERT_TZ(tg.CreatedDate,'+00:00','${currentOffset}') AS GPSCreatedDate`,
        `
          CASE 
            WHEN tl.CreatedDate IS NOT NULL 
            THEN CONVERT_TZ(tl.CreatedDate,'+00:00','${currentOffset}') 
            ELSE CONVERT_TZ(tv.CreatedDate,'+00:00','${currentOffset}') 
          END AS CreatedDate
        `,
        'CASE WHEN tl.id IS NULL THEN false ELSE true END AS IsLicenceHave',
        'tl.LicenceNo AS LicenceNo',
      ])
      .leftJoin('tblsimdetails', 'ts', 'tg.idSim = ts.id')
      .leftJoin('tbllicencemanager', 'tl', 'tg.DeviceId = tl.DeviceId')
      .leftJoin(
        'tblvehicle',
        'tv',
        'tg.DeviceId = tv.deviceid AND tv.IsDelete = 0'
      )
      .leftJoin('tbluserinformation', 'tsuVehicle', 'tsuVehicle.id = tv.iduser')
      .leftJoin('tbluserinformation', 'tsu2', 'tsu2.id = tg.idSalesAgent')
      .leftJoin('tbldeviceagentretailer', 'tdr', 'tdr.deviceId = tg.DeviceId')
      .leftJoin('tbluserinformation', 'tsu', 'tsu.id = tdr.agentId')
      .leftJoin('tbluserinformation', 'tsu1', 'tsu1.id = tdr.idDistributor')
      .leftJoin('tblcountrymgmt', 'tc', 'tc.id = tg.CountryId')
      .where('tg.DeviceId = :deviceId', { deviceId });
    const result = await queryBuilder.getRawMany();
    if (result.length > 0) {
      return {
        success: true,
        result,
      };
    }
    return {
      success: false,
      result: 'no data found',
    };
  }
  async getSimByDeviceId(deviceId: string): Promise<any | null> {
    const device = await this.deviceRepository.findOne({
      where: { deviceId: deviceId },
    });

    if (!device || !device.idSim) {
      return null;
    }

    const sim = await this.dataSource.getRepository(Tblsimdetails).findOne({
      where: { id: Number(device.idSim) },
    });

    return sim ?? null;
  }
  async detachSimFromDevice(deviceId: string) {
    const device = await this.deviceRepository.findOne({
      where: { deviceId: deviceId },
    });

    if (!device) {
      return {
        success: false,
        message: 'Invalid GPS Device.',
      };
    }
    device.idSim = null;
    const savedDevice = await this.deviceRepository.save(device);

    if (!savedDevice) {
      return {
        success: false,
        message: 'Tracker not detached.',
      };
    }

    return {
      success: true,
      message: 'Tracker detached successfully.',
    };
  }
}
