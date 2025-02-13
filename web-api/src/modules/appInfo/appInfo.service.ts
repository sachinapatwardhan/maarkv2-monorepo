import { ConflictException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { GenericQueryService } from "../../services/generic-query.service";
import { Tblappinfo, Tbllicencemanager } from "@bugz-mono/shared-database";
import { AppInfoSummaryDto, AppLoginSelectDto, GetByIdDto, SingleResponseDto, UpdateAppInfoDto, UrlAppInfoDto } from "@bugz-mono/shared-dtos";
import { DataSource, QueryRunner, Repository, SelectQueryBuilder } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { FilterCriteria, LicenceExcelInfoDto, LicenceInfoDto, PropertyFilter } from "@bugz-mono/shared-dtos";
import { Pagination, SortCriteria } from "@bugz-mono/shared-interfaces";
import * as XLSX from 'xlsx';
import { join } from 'path';
import { generateRandomFileName } from "../../services/utilities";
import { plainToInstance } from "class-transformer";

@Injectable()
export class AppInfoService extends GenericQueryService<Tblappinfo>{
  private readonly logger = new Logger(AppInfoService.name);
  private alias='tblappinfo';
  excelColumns = ['IMEI', 'SIMSerialnumber', 'SIMPhoneno', 'Version'];

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblappinfo) private readonly appInfoRepository: Repository<Tblappinfo>,
    )  {
    super(appInfoRepository);
  }
  async getOne(dto: GetByIdDto): Promise<Tblappinfo> {
    try {
      return await this.appInfoRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :appId`, { appId: dto.id })
      .getOne();
    } catch (error) {
      this.logger.error('getOne=>', error);
    }
  }
  async getByUrl(url: string):Promise<SingleResponseDto<UrlAppInfoDto>>{
    try {
      const adminOnly= url.includes("admin");
      if(adminOnly){
        const adminApp= await this.appInfoRepository.createQueryBuilder(this.alias)
          .where(`${this.alias}.adminUrl= :adminUrl`, { adminUrl: url })
          .getOne();
        const dto: UrlAppInfoDto={
          id: adminApp.id,
            appName: adminApp.appName,
            webAppLoginLogo: adminApp.webAppLoginLogo,
            adminOnly: adminOnly
        };
        return {
          success:true,
          message: 'Found ADMIN',
          data: {
            result : dto
          }
        };
        
      }
      
      
    } catch (error) {
      this.logger.error('getOne=>', error);
    }
  }
  async getAll(filtersJson?: string,paginationJson?: string,sortJson?: string, propertyJson?: string): Promise<{result:any[], total:number}> {
      try {
        const queryBuilder = this.appInfoRepository.createQueryBuilder(this.alias)
          .leftJoin(`${this.alias}.devices`, 'devices')
          .addSelect('COUNT(devices.id)', `deviceCount`)
          .groupBy(`${this.alias}.id`);
        
        const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
        this.applyFilters(queryBuilder,this.alias,filters);
        
        const sort: SortCriteria[] = sortJson ? JSON.parse(sortJson) : [];
        this.applySort(queryBuilder, this.alias, sort);
        const total = await queryBuilder.getCount(); 
        
        const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:50};
        this.applyPagination(queryBuilder,pagination);
        const result= await queryBuilder.getRawMany();
        const apps: AppInfoSummaryDto[] = this.transformManyRawToDto(result);
        return {result:apps, total }
        
      } catch (error) {
        this.logger.error('getAll=>', error);
      }
  }

  getLoginSelect(){
    const alias1 = `${this.alias}1`;
    const alias2 = `${this.alias}2`;
    const qb1 = this.appInfoRepository.createQueryBuilder(alias1)
    .select([
      `${alias1}.id as id`, 
      `${alias1}.appname`, 
      `${alias1}.WebAppLoginLogo`, 
      `${alias1}.adminUrl as url`, 
      '1 as admin',
      `${alias1}.backColor  as backColor`,
      `${alias1}.foreColor as foreColor`
    ]);
    const qb2 = this.appInfoRepository.createQueryBuilder(alias2)
    .select([
      `${alias2}.id as id`, 
      `${alias2}.appname`, 
      `${alias2}.WebAppLoginLogo`, 
      `${alias2}.webAppUrl as url`, 
      '0 as admin',
      `${alias2}.backColor as backColor`,
      `${alias2}.foreColor as foreColor`
    ]);
    const rawQuery = `(${qb1.getQuery()}) UNION (${qb2.getQuery()}) ORDER BY 4`;
    const result = this.appInfoRepository.query(rawQuery);
    // return this.transformAppLoginSelectResultToDto(result);
    return  plainToInstance(AppLoginSelectDto, result);
 
  }

  private transformAppLoginSelectResultToDto(rawArray): AppLoginSelectDto[] {
    return rawArray.map((raw) => ({
      id: raw.tblappinfo_Id,
      appName: raw.appname,
      WebAppLoginLogo: raw.WebAppLoginLogo,
      url: raw.url,
      admin: raw.admin,
      backColor: raw.tblappinfo1_BackColor,
      foreColor: raw.tblappinfo1_ForeColor
    }));
  }

  private transformManyRawToDto(rawArray: any[]): AppInfoSummaryDto[] {
    return rawArray.map((raw) => this.transformToDto(raw));
  }

  private transformToDto(raw: any): AppInfoSummaryDto {
    return {
      id: raw.tblappinfo_Id,
      appName: raw.tblappinfo_AppName,
      bundleId: raw.tblappinfo_BundleId,
      iosCertificate: raw.tblappinfo_IOSCertificate,
      iosKey: raw.tblappinfo_IOSKey,
      androidId: raw.tblappinfo_AndroidId,
      androidSenderId: raw.tblappinfo_AndroidSenderId,
      createdDate: new Date(raw.tblappinfo_CreatedDate),
      createdBy: raw.tblappinfo_CreatedBy,
      imageLogo: raw.tblappinfo_ImageLogo,
      adminUrl: raw.tblappinfo_AdminUrl,
      webAppUrl: raw.tblappinfo_WebAppUrl,
      webAppLoginLogo: raw.tblappinfo_WebAppLoginLogo,
      webAppHeaderLogo: raw.tblappinfo_WebAppHeaderLogo,
      licenceRenewalType: raw.tblappinfo_LicenceRenewalType,
      licenceType: raw.tblappinfo_LicenceType,
      deviceCount: parseInt(raw.deviceCount, 10), // Convert deviceCount to a number
    };
  }

  async getList(): Promise<{result:any[], total:number}> {
    try {

      const result = await this.appInfoRepository
        .createQueryBuilder(this.alias)
        .orderBy(`${this.alias}.appName`, 'ASC')
        .getMany();
        
      const listApps = result.map(entity => {
        return {
          id: entity.id,
          name: entity.appName
        };
      });
      return { result: listApps, total: listApps.length   }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }

  async createAppInfo(dto:UpdateAppInfoDto){
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try { 
      const app = await queryRunner.manager.findOne(Tblappinfo, { where: { appName :dto.appName }});
      if (app) {
        throw new ConflictException(`App with name '${dto.appName}' already exists`);
      }
      await queryRunner.startTransaction();
      const newApp= queryRunner.manager.create(Tblappinfo, dto);
       const newlyCreatedApp = await queryRunner.manager.save(newApp);
      await queryRunner.commitTransaction();
      return newlyCreatedApp;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error("updateDevice=>",error);
      throw error;
    } finally {
      await queryRunner.release();
    }  
  }

  async updateAppInfo(id:number, dto:UpdateAppInfoDto){
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try { 
      const app = await queryRunner.manager.findOne(Tblappinfo, { where: { id :id }});
      if (!app) {
        throw new NotFoundException('App not found');
      }
      app.appName = dto.appName;
      app.bundleId = dto.bundleId;
      app.adminUrl = dto.adminUrl;
      app.androidId = dto.androidId;
      app.androidSenderId = dto.androidSenderId;
      app.imageLogo = dto.imageLogo;
      app.iosCertificate = dto.iosCertificate;
      app.iosKey = dto.iosKey;
      app.licenceRenewalType = dto.licenceRenewalType;
      app.licenceType = dto.licenceType;
      app.webAppHeaderLogo = dto.webAppHeaderLogo;
      app.webAppLoginLogo = dto.webAppLoginLogo;
      app.webAppUrl = dto.webAppUrl;  
      await queryRunner.startTransaction();
      await queryRunner.manager.save(app);
      await queryRunner.commitTransaction();
      return app;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error("updateDevice=>",error);
      throw error;
    } finally {
      await queryRunner.release();
    }  
  }


}