import { Injectable, Logger } from "@nestjs/common";
import { GenericQueryService } from "../../services/generic-query.service";
import { Tbllicencemanager } from "@bugz-mono/shared-database";
import { DataSource, Repository, SelectQueryBuilder } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { FilterCriteria, LicenceExcelInfoDto, LicenceInfoDto, PropertyFilter } from "@bugz-mono/shared-dtos";
import { Pagination } from "@bugz-mono/shared-interfaces";
import * as XLSX from 'xlsx';
import { join } from 'path';
import { generateRandomFileName } from "../../services/utilities";

@Injectable()
export class BillingsService extends GenericQueryService<Tbllicencemanager>{
  private readonly logger = new Logger(BillingsService.name);
  private alias='tbllicencemanager';
  excelColumns = ['IMEI', 'SIMSerialnumber', 'SIMPhoneno', 'Version'];

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tbllicencemanager) private readonly licenceRepository: Repository<Tbllicencemanager>,
    )  {
    super(licenceRepository);
  }

  async getAllLicences(filtersJson?: string, paginationJson?: string, propertyJson?: string): Promise<{result:any[], total:number}> {
      try {

        const queryBuilder = this.licenceRepository.createQueryBuilder(this.alias)
          .andWhere(`${this.alias}.isDeleted= :isDeleted`, { isDeleted: 0 })
          .leftJoinAndSelect(`${this.alias}.gpsDevice`, 'gpsDevice')
          .innerJoinAndSelect('gpsDevice.simDetail', 'simDetail')
          .innerJoinAndSelect(`gpsDevice.app`, 'app')
          .leftJoinAndSelect('gpsDevice.vehicle', 'vehicle', 'vehicle.isDelete = :isDelete', { isDelete: 0 })
          .leftJoinAndSelect('vehicle.user', 'user')
          .innerJoinAndSelect('vehicle.vehicleType', 'vehicleType')
          .leftJoinAndSelect('gpsDevice.agentRetailerDistributor', 'agentRetailerDistributor')
          .leftJoinAndSelect('agentRetailerDistributor.agent', 'agent')
          .leftJoinAndSelect('agentRetailerDistributor.retailer', 'retailer')
          .leftJoinAndSelect('agentRetailerDistributor.distributor', 'distributor');
        
        const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
        this.applyFilters(queryBuilder,this.alias,filters);
        
        const propFilter :PropertyFilter = propertyJson? JSON.parse(propertyJson):{};
        if(propFilter && propFilter.name==="licenceStatus"){
            await this.applyFilterLicenceStatus(queryBuilder,propFilter.value);
        }
        
        const total = await queryBuilder.getCount(); 
        
        const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:50};
        this.applyPagination(queryBuilder,pagination);
        const result= await queryBuilder.getMany();

        const licences: LicenceInfoDto[] = result.map(entity => {
          return {
            id: entity.id,
            deviceId: entity.deviceId,
            deviceType: entity?.gpsDevice?.type,
            vehicleName:entity?.gpsDevice?.vehicle?.name,
            vehicleType:entity?.gpsDevice?.vehicle?.vehicleType?.type,
            simSerialNum:entity?.gpsDevice?.simDetail?.serialNum,
            simPhoneNum:entity?.gpsDevice?.simDetail?.phoneNum,
            email: entity.gpsDevice?.vehicle?.user?.email,
            phone: entity.gpsDevice?.vehicle?.user?.phone,
            expiryDate: entity.expiryDate,
            daysLeft: entity.daysToExpire,
            licenceStatus :entity.licenceStatus,
            licenceRenewalType: entity.licenceRenewalType,
            licenceType: entity.licenceType,
            lastLoginDate: entity.gpsDevice?.vehicle?.user?.lastLogin,
            simStatus: entity.gpsDevice?.simDetail?.status,
            emailAgent: entity.gpsDevice?.agentRetailerDistributor?.agent?.email,
            emailRetailer: entity.gpsDevice?.agentRetailerDistributor?.retailer?.email,
            emailDistributor: entity.gpsDevice?.agentRetailerDistributor?.distributor?.email,
          };
        });
        return {result:licences, total }
        
      } catch (error) {
        this.logger.error('getAllLicences=>', error);
      }
  }

  async applyFilterLicenceStatus(queryBuilder: SelectQueryBuilder<Tbllicencemanager>, propValue :string){
    const today = new Date();
    let whereClause;
    switch (propValue) {
      case "Expired":
        whereClause = `DATEDIFF(${this.alias}.expiryDate, :today) <= 0`;
        break;
      case "ExpiringSoon":
        whereClause = `DATEDIFF(${this.alias}.expiryDate, :today) > 0 AND DATEDIFF(${this.alias}.expiryDate, :today) <= 30`;
        break;
      case "Active":
        whereClause = `DATEDIFF(${this.alias}.expiryDate, :today) > 30`;
        break;
      default:
        throw new Error("Invalid licence status");
    }
    queryBuilder.andWhere(whereClause, { today: today.toISOString().split("T")[0] })

  }

  async generateLicencesExcelFile(filtersJson?: string, propertyJson?: string): Promise<string> {
    try {
      const queryBuilder = this.licenceRepository.createQueryBuilder(this.alias)
      .andWhere(`${this.alias}.isDeleted= :isDeleted`, { isDeleted: 0 })
      .leftJoinAndSelect(`${this.alias}.gpsDevice`, 'gpsDevice')
      .leftJoinAndSelect('gpsDevice.agentRetailerDistributor', 'agentRetailerDistributor')
      .leftJoinAndSelect('agentRetailerDistributor.agent', 'agent')
      .leftJoinAndSelect('agentRetailerDistributor.retailer', 'retailer')
      .leftJoinAndSelect('agentRetailerDistributor.distributor', 'distributor')
      .leftJoinAndSelect('gpsDevice.simDetail', 'simDetail')
      .leftJoinAndSelect('gpsDevice.vehicle', 'vehicle', 'vehicle.isDelete = :isDelete', { isDelete: 0 })
      .innerJoinAndSelect('vehicle.user', 'user')
      .innerJoinAndSelect('vehicle.vehicleType', 'vehicleType');
      
      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      
      const propFilter :PropertyFilter = propertyJson? JSON.parse(propertyJson):{};
      if(propFilter && propFilter.name==="licenceStatus"){
          await this.applyFilterLicenceStatus(queryBuilder,propFilter.value);
      }
      const result= await queryBuilder.getMany();
      const licences: LicenceExcelInfoDto[] = result.map(entity => {
        return {
          deviceId: entity.deviceId,
          email: entity.gpsDevice?.vehicle?.user?.email,
          phone: entity.gpsDevice?.vehicle?.user?.phone,
          expiryDate: entity.expiryDate,
          daysLeft: entity.daysToExpire,
          licenceStatus :entity.licenceStatus,
          licenceRenewalType: entity.licenceRenewalType,
          lastLoginDate: entity.gpsDevice?.vehicle?.user?.lastLogin,
          simStatus: entity.gpsDevice?.simDetail?.status,
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(licences);
      this.autoFitColumns(worksheet, licences);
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
      this.logger.error("generateLicencesExcelFile=>",error);
      throw new Error('Failed to generate Excel file');
    }
    
  }


}