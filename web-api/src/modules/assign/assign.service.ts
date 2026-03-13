import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import {
  Tbldeviceagentretailer,
  Tblgpsdevice,
  Tbluserinformation,
} from '@bugz-mono/shared-database';
import {
  AssignDeviceDto,
  UploadDeviceAgentRetailerDto,
  UploadDeviceDistributorDto,
  UploadDeviceSalesAgentDto,
  UploadResponseResultDto,
} from '@bugz-mono/shared-dtos';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { FilterCriteria } from '@bugz-mono/shared-dtos';
import * as XLSX from 'xlsx';
import { join } from 'path';
import { generateRandomFileName } from '../../services/utilities';

@Injectable()
export class AssignService extends GenericQueryService<Tblgpsdevice> {
  private readonly logger = new Logger(AssignService.name);
  private alias = 'tblappinfo';

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblgpsdevice)
    private readonly deviceRepository: Repository<Tblgpsdevice>
  ) {
    super(deviceRepository);
  }

  // #region SALES AGENT
  async assignSalesAgent(dto: AssignDeviceDto): Promise<any> {
    const idsArray = dto.deviceIds.split(',').map((id) => id.trim());
    if (!idsArray.length) {
      throw new Error('No valid device IDs provided');
    }
    const devices = await this.deviceRepository.find({
      where: { deviceId: In(idsArray) },
    });
    if (devices.length !== idsArray.length) {
      throw new NotFoundException('Some devices were not found');
    }
    const result = await this.deviceRepository.update(
      { deviceId: In(idsArray) },
      { idSalesAgent: dto.entityId }
    );
    return result;
  }
  async generateAssignedSalesAgentExcelFile(
    filtersJson?: string
  ): Promise<string> {
    try {
      this.alias = 'tblgpsdevice';
      const queryBuilder = await this.dataSource
        .createQueryBuilder(Tblgpsdevice, this.alias)
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(`${this.alias}.salesAgent`, 'salesAgent')
        .orderBy(`${this.alias}.createdDate`, 'DESC');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);
      const total = await queryBuilder.getCount();
      const result = await queryBuilder.getMany();

      const devicesDto = result.map((device) => ({
        device: device.deviceId,
        SalesAgent: device.salesAgent?.email,
        appName: device.app?.appName,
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
      this.logger.error('generateExcelFile=>', error);
      throw new Error('Failed to generate Excel file for sales Agent');
    }
  }
  async importAssignSalesAgentExcelFile(
    file: Express.Multer.File,
    idApp: number
  ): Promise<UploadResponseResultDto> {
    const excelColumns = ['IMEI', 'AssignToUser'];
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
      header: 1,
    });
    if (data.length === 0) {
      throw new Error('The Excel file is empty');
    }
    const headers = data[0] as string[];
    const missingColumns = excelColumns.filter((col) => !headers.includes(col));
    if (missingColumns.length > 0) {
      throw new Error(
        `The uploaded file is missing the following required columns: ${missingColumns.join(
          ', '
        )}`
      );
    }
    const dataWithoutHeaders = data.slice(1);

    const deviceSalesAgents: UploadDeviceSalesAgentDto[] =
      dataWithoutHeaders.map((row) => ({
        imei: row[0].toString(),
        email: row[1].toString(),
        idApp: idApp,
      }));
    if (deviceSalesAgents.length === 0) {
      throw new Error('No data found to import.');
    }
    return this.updateAssignSalesAgentData(deviceSalesAgents);
  }
  private async updateAssignSalesAgentData(
    data: UploadDeviceSalesAgentDto[]
  ): Promise<UploadResponseResultDto> {
    const errors: { imei?: string; email?: string; error?: string }[] = [];
    let successCount = 0;
    const updateDevices: Tblgpsdevice[] = [];
    const updateDeviceAgentRetailer: Tbldeviceagentretailer[] = [];
    const insertDeviceAgentRetailer: Tbldeviceagentretailer[] = [];
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const appExists = await queryRunner.manager.findOne(Tblgpsdevice, {
        where: { id: data[0].idApp },
      });
      if (!appExists) {
        return { success: 0, failed: 0, errors: ['Invalid App.'] };
      }
      for (const row of data) {
        if (!row.imei || !row.email) {
          errors.push({
            imei: row.imei,
            email: row.email,
            error: 'Invalid input data',
          });
          continue;
        }
        const userExists = await queryRunner.manager.findOne(
          Tbluserinformation,
          { where: { email: row.email, idApp: row.idApp } }
        );
        const deviceExists = await queryRunner.manager.findOne(Tblgpsdevice, {
          where: { imei: row.imei, idApp: row.idApp },
        });
        if (!userExists) {
          errors.push({
            imei: row.imei,
            email: row.email,
            error: `Sales Agent does not exist or not belonging to ${appExists?.appName}`,
          });
          continue;
        }
        if (!deviceExists) {
          errors.push({
            imei: row.imei,
            email: row.email,
            error: `Device does not exist or not belonging to ${appExists?.appName}`,
          });
          continue;
        }
        if (userExists && deviceExists) {
          deviceExists.idSalesAgent = userExists.id;
          updateDevices.push(deviceExists);
          const agentRetailerExists = await queryRunner.manager.findOne(
            Tbldeviceagentretailer,
            { where: { deviceId: deviceExists.deviceId } }
          );
          if (agentRetailerExists) {
            agentRetailerExists.agentId = userExists.id;
            updateDeviceAgentRetailer.push(agentRetailerExists);
          } else {
            const newRecord = queryRunner.manager.create(
              Tbldeviceagentretailer,
              {
                deviceId: deviceExists.deviceId,
                agentId: userExists.id,
                createdDatetime: new Date(),
              }
            );
            insertDeviceAgentRetailer.push(newRecord);
          }
        }
      }
      if (updateDevices.length > 0) {
        const updatedDevices = await Promise.all(
          updateDevices.map(({ deviceId, idSalesAgent }) =>
            queryRunner.manager.update(
              Tblgpsdevice,
              { deviceId },
              { idSalesAgent }
            )
          )
        );
        successCount = updatedDevices.length;
      }
      if (updateDeviceAgentRetailer.length > 0) {
        const updatedAgentRetailer =
          await queryRunner.manager.save<Tbldeviceagentretailer>(
            updateDeviceAgentRetailer
          );
        successCount += updatedAgentRetailer.length;
      }
      if (insertDeviceAgentRetailer.length > 0) {
        const insertedAgentRetailer =
          await queryRunner.manager.save<Tbldeviceagentretailer>(
            insertDeviceAgentRetailer
          );
        successCount += insertedAgentRetailer.length;
      }
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new Error('Failed to import data: ' + error.message);
    } finally {
      await queryRunner.release();
    }
    return {
      success: successCount,
      failed: errors.length,
      errors,
    };
  }
  //#endregion

  // #region DISTRIBUTORS
  async assignDistributor(dto: AssignDeviceDto): Promise<any> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const idsArray = dto.deviceIds.split(',').map((id) => id.trim());
      if (!idsArray.length) {
        throw new Error('No valid device IDs provided');
      }
      const repository = queryRunner.manager.getRepository(
        Tbldeviceagentretailer
      );
      const existingDevices = await queryRunner.manager.find(
        Tbldeviceagentretailer,
        { where: { deviceId: In(idsArray) } }
      );
      const existingDeviceIds = existingDevices.map(
        (device) => device.deviceId
      );
      const missingDeviceIds = idsArray.filter(
        (id) => !existingDeviceIds.includes(id)
      );
      if (existingDeviceIds.length > 0) {
        await queryRunner.manager.update(
          Tbldeviceagentretailer,
          { deviceId: In(existingDeviceIds) },
          { idDistributor: dto.entityId }
        );
      }
      if (missingDeviceIds.length > 0) {
        const newDevices = missingDeviceIds.map((deviceId) => ({
          deviceId,
          idDistributor: dto.entityId,
          createdDatetime: new Date(),
        }));
        await queryRunner.manager
          .createQueryBuilder()
          .insert()
          .into(Tbldeviceagentretailer)
          .values(newDevices)
          .execute();
      }
      await queryRunner.commitTransaction();
      return {
        success: true,
        message: `Distributor assigned to ${idsArray.length} devices successfully`,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new Error(`Transaction failed: ${error.message}`);
    }
  }
  async generateAssignedDistributorExcelFile(
    filtersJson?: string
  ): Promise<string> {
    try {
      this.alias = 'tblgpsdevice';
      const queryBuilder = await this.dataSource
        .createQueryBuilder(Tblgpsdevice, this.alias)
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(
          `${this.alias}.agentRetailerDistributor`,
          'agentRetailerDistributor'
        )
        .leftJoinAndSelect(
          `agentRetailerDistributor.distributor`,
          'distributor'
        )
        .orderBy(`${this.alias}.createdDate`, 'DESC');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);
      const total = await queryBuilder.getCount();
      const result = await queryBuilder.getMany();

      const devicesDto = result.map((device) => {
        const ard =
          device.agentRetailerDistributor &&
          device.agentRetailerDistributor.length > 0
            ? device.agentRetailerDistributor[
                device.agentRetailerDistributor.length - 1
              ]
            : undefined;
        return {
          device: device.deviceId,
          Distributor: ard?.distributor?.email,
          appName: device.app?.appName,
        };
      });
      const worksheet = XLSX.utils.json_to_sheet(devicesDto);
      this.autoFitColumns(worksheet, devicesDto);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        'DistributorwiseDevices'
      );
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
      throw new Error('Failed to generate Excel file for distributor');
    }
  }
  async importAssignDistributorExcelFile(
    file: Express.Multer.File,
    idApp: number,
    idDistributor: number
  ): Promise<UploadResponseResultDto> {
    const excelColumns = ['DeviceID'];
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
      header: 1,
    });
    if (data.length === 0) {
      throw new Error('The Excel file is empty');
    }
    const headers = data[0] as string[];
    const missingColumns = excelColumns.filter((col) => !headers.includes(col));
    if (missingColumns.length > 0) {
      throw new Error(
        `The uploaded file is missing the following required columns: ${missingColumns.join(
          ', '
        )}`
      );
    }
    const dataWithoutHeaders = data.slice(1);

    const deviceDistributor: UploadDeviceDistributorDto[] =
      dataWithoutHeaders.map((row) => ({
        deviceId: row[0].toString(),
        idApp: idApp,
        idDistributor: idDistributor,
      }));
    if (deviceDistributor.length === 0) {
      throw new Error('No data found to import.');
    }
    return this.updateAssignDistributorData(deviceDistributor);
  }
  private async updateAssignDistributorData(
    data: UploadDeviceDistributorDto[]
  ): Promise<UploadResponseResultDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const errors: { deviceId?: string; error?: string }[] = [];
    const updateRecords: Tbldeviceagentretailer[] = [];
    const insertRecords: Tbldeviceagentretailer[] = [];
    let successCount = 0;
    try {
      const appExists = await queryRunner.manager.findOne(Tblgpsdevice, {
        where: { id: data[0].idApp },
      });
      if (!appExists) {
        return { success: 0, failed: 0, errors: ['Invalid App.'] };
      }
      for (const row of data) {
        if (!row.deviceId) {
          errors.push({ deviceId: row.deviceId, error: 'Invalid input data' });
          continue;
        }
        const userExists = await queryRunner.manager.findOne(
          Tbluserinformation,
          { where: { id: row.idDistributor, idApp: row.idApp } }
        );
        const deviceExists = await queryRunner.manager.findOne(Tblgpsdevice, {
          where: { deviceId: row.deviceId, idApp: row.idApp },
        });
        if (!userExists) {
          errors.push({
            deviceId: row.deviceId,
            error: `Distributor does not exist or not belonging to ${appExists?.appName}`,
          });
          continue;
        }
        if (!deviceExists) {
          errors.push({
            deviceId: row.deviceId,
            error: `Device does not exist or not belonging to ${appExists?.appName}`,
          });
          continue;
        }
        if (userExists && deviceExists) {
          const recordExists = await queryRunner.manager.findOne(
            Tbldeviceagentretailer,
            { where: { deviceId: row.deviceId } }
          );
          if (recordExists) {
            recordExists.idDistributor = row.idDistributor;
            updateRecords.push(deviceExists);
          } else {
            const newRecord = queryRunner.manager.create(
              Tbldeviceagentretailer,
              {
                deviceId: row.deviceId,
                idDistributor: row.idDistributor,
                createdDatetime: new Date(),
              }
            );
            insertRecords.push(newRecord);
          }
        }
      }

      if (updateRecords.length > 0) {
        const updateResult =
          await queryRunner.manager.save<Tbldeviceagentretailer>(updateRecords);
        successCount = updateResult.length;
      }
      if (insertRecords.length > 0) {
        const insertResult =
          await queryRunner.manager.save<Tbldeviceagentretailer>(insertRecords);
        successCount += insertResult.length;
      }

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new Error('Failed to import data: ' + error.message);
    } finally {
      await queryRunner.release();
    }

    return {
      success: successCount,
      failed: errors.length,
      errors,
    };
  }

  //#endregion

  // #region AGENT RETAILERS
  async assignAgentRetailer(dto: AssignDeviceDto): Promise<any> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const idsArray = dto.deviceIds.split(',').map((id) => id.trim());
      if (!idsArray.length) {
        throw new Error('No valid device IDs provided');
      }
      const repository = queryRunner.manager.getRepository(
        Tbldeviceagentretailer
      );
      const existingDevices = await queryRunner.manager.find(
        Tbldeviceagentretailer,
        { where: { deviceId: In(idsArray) } }
      );
      const existingDeviceIds = existingDevices.map(
        (device) => device.deviceId
      );
      const missingDeviceIds = idsArray.filter(
        (id) => !existingDeviceIds.includes(id)
      );
      if (existingDeviceIds.length > 0) {
        await queryRunner.manager.update(
          Tbldeviceagentretailer,
          { deviceId: In(existingDeviceIds) },
          { retailerId: dto.entityId }
        );
      }
      if (missingDeviceIds.length > 0) {
        const newDevices = missingDeviceIds.map((deviceId) => ({
          deviceId,
          retailerId: dto.entityId,
          createdDatetime: new Date(),
        }));
        await queryRunner.manager
          .createQueryBuilder()
          .insert()
          .into(Tbldeviceagentretailer)
          .values(newDevices)
          .execute();
      }
      await queryRunner.commitTransaction();
      return {
        success: true,
        message: `Retailer assigned to ${idsArray.length} devices successfully`,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new Error(`Transaction failed: ${error.message}`);
    }
  }
  async generateAssignedAgentRetailerExcelFile(
    filtersJson?: string
  ): Promise<string> {
    try {
      this.alias = 'tblgpsdevice';
      const queryBuilder = await this.dataSource
        .createQueryBuilder(Tblgpsdevice, this.alias)
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(`${this.alias}.salesAgent`, 'salesAgent')
        .leftJoinAndSelect(
          `${this.alias}.agentRetailerDistributor`,
          'agentRetailerDistributor'
        )
        .leftJoinAndSelect(`agentRetailerDistributor.retailer`, 'retailer')
        .orderBy(`${this.alias}.createdDate`, 'DESC');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);
      const total = await queryBuilder.getCount();
      const result = await queryBuilder.getMany();

      const devicesDto = result.map((device) => {
        const ard =
          device.agentRetailerDistributor &&
          device.agentRetailerDistributor.length > 0
            ? device.agentRetailerDistributor[
                device.agentRetailerDistributor.length - 1
              ]
            : undefined;
        return {
          device: device.deviceId,
          SalesAgent: device.salesAgent?.email,
          Retailer: ard?.retailer?.email,
          appName: device.app?.appName,
        };
      });
      const worksheet = XLSX.utils.json_to_sheet(devicesDto);
      this.autoFitColumns(worksheet, devicesDto);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        'AgentRetailerwiseDevices'
      );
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
  async importAssignAgentRetailerExcelFile(
    file: Express.Multer.File,
    idApp: number,
    agentId: number,
    retailerId: number
  ): Promise<UploadResponseResultDto> {
    const excelColumns = ['DeviceID'];
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
      header: 1,
    });
    if (data.length === 0) {
      throw new Error('The Excel file is empty');
    }
    const headers = data[0] as string[];
    const missingColumns = excelColumns.filter((col) => !headers.includes(col));
    if (missingColumns.length > 0) {
      throw new Error(
        `The uploaded file is missing the following required columns: ${missingColumns.join(
          ', '
        )}`
      );
    }
    const dataWithoutHeaders = data.slice(1);

    const deviceAgentRetailers: UploadDeviceAgentRetailerDto[] =
      dataWithoutHeaders.map((row) => ({
        deviceId: row[0].toString(),
        idApp: idApp,
        agentId: agentId,
        retailerId: retailerId,
      }));
    if (deviceAgentRetailers.length === 0) {
      throw new Error('No data found to import.');
    }
    return this.updateAssignAgentRetailerData(deviceAgentRetailers);
  }
  private async updateAssignAgentRetailerData(
    data: UploadDeviceAgentRetailerDto[]
  ): Promise<UploadResponseResultDto> {
    const errors: { deviceId?: string; error?: string }[] = [];
    const updateRecords: Tbldeviceagentretailer[] = [];
    let successCount = 0;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const appExists = await queryRunner.manager.findOne(Tblgpsdevice, {
        where: { id: data[0].idApp },
      });
      if (!appExists) {
        return { success: 0, failed: 0, errors: ['Invalid App.'] };
      }
      for (const row of data) {
        if (!row.deviceId) {
          errors.push({ deviceId: row.deviceId, error: 'Invalid input data' });
          continue;
        }
        const agentExists = await queryRunner.manager.findOne(
          Tbluserinformation,
          { where: { id: row.agentId, idApp: row.idApp } }
        );
        const retailerExists = await queryRunner.manager.findOne(
          Tbluserinformation,
          { where: { id: row.retailerId, idApp: row.idApp } }
        );
        const deviceExists = await queryRunner.manager.findOne(Tblgpsdevice, {
          where: { deviceId: row.deviceId, idApp: row.idApp },
        });
        if (!agentExists) {
          errors.push({
            deviceId: row.deviceId,
            error: `Agent does not exist or not belonging to ${appExists?.appName}`,
          });
          continue;
        }
        if (!retailerExists) {
          errors.push({
            deviceId: row.deviceId,
            error: `Retailer does not exist or not belonging to ${appExists?.appName}`,
          });
          continue;
        }
        if (!deviceExists) {
          errors.push({
            deviceId: row.deviceId,
            error: `Device does not exist or not belonging to ${appExists?.appName}`,
          });
          continue;
        }
        if (agentExists && retailerExists && deviceExists) {
          const recordExists = await queryRunner.manager.findOne(
            Tbldeviceagentretailer,
            { where: { deviceId: row.deviceId, agentId: row.agentId } }
          );
          if (recordExists) {
            recordExists.retailerId = row.retailerId;
            updateRecords.push(deviceExists);
          } else {
            errors.push({
              deviceId: row.deviceId,
              error: `Agent does not match`,
            });
            continue;
          }
        }
      }
      if (updateRecords.length > 0) {
        const updateResult =
          await queryRunner.manager.save<Tbldeviceagentretailer>(updateRecords);
        successCount = updateResult.length;
      }
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new Error('Failed to import data: ' + error.message);
    } finally {
      await queryRunner.release();
    }

    return {
      success: successCount,
      failed: errors.length,
      errors,
    };
  }
  //#endregion
}
