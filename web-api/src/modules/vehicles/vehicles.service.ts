/* eslint-disable @typescript-eslint/no-explicit-any */

import { Tblgpsdevice, Tbluserinformation, Tblvehicle,Tblvehicletype } from '@bugz-mono/shared-database';
import { AddEditVehicleDto, FilterCriteria, GetByIdDto, SingleResponseDto, VehicleGeneralInfoDto, } from '@bugz-mono/shared-dtos';
import { Injectable, Logger, NotFoundException, } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { SimDetailService } from '../simDetail/simDetail.service';
import { CountriesService } from '../countries/countries.service';
import { DuplicateValueException } from '../../exceptions/duplicate-value.exception';

@Injectable()
export class VehiclesService extends GenericQueryService<Tblvehicle>{
  private readonly logger = new Logger(VehiclesService.name);
  private alias='tblvehicle';
  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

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
        .leftJoinAndSelect(`${this.alias}.vehicleType`, "vehicleType")
        // .leftJoinAndSelect(
        //   `${this.alias}.tblgpsdata2`,
        //   `tblgpsdata2`,
        //   `tblgpsdata2.deviceId = (SELECT c.deviceId FROM tblgpsdata2 c WHERE c.deviceId = ${this.alias}.deviceId ORDER BY c.datetime DESC LIMIT 1)`
        // )
        .orderBy(`${this.alias}.createdDate`, "DESC") ;

      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);

      const total = await queryBuilder.getCount(); 
      
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:10};
      this.applyPagination(queryBuilder,pagination);
      const result= await queryBuilder.getMany();

      return {result, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getGeneralInfo(dto: GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
  
      const entity = await this.vehicleRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :vehicleId`, { vehicleId: dto.id })
      .leftJoinAndSelect(`${this.alias}.app`, "app")
      .leftJoinAndSelect(`${this.alias}.user`, "user")
      .leftJoinAndSelect(`${this.alias}.device`, "device")
      .getOne();
      if (!entity) {
        return {
          success: false,
          message: 'User not found.',
        };
      }
      const vehicle =  {
        id: entity.id,
        email: entity.user?.email,
        imei: entity.device?.imei,
        deviceId: entity.deviceId,
        idApp: entity.idApp,
        userId: entity.idUser
       
      };
      return {
        success: true,
        message: 'vehicle found.',
        data: {
          result: vehicle,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching User. ${error}`,
      };  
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
  async createVehicle(data: AddEditVehicleDto): Promise<Tblgpsdevice> {
    
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try { 
      const existingVehicle = await queryRunner.manager.findOne(Tblvehicle, { where: [{ name: data.name } ] });
      if(existingVehicle){
        throw new DuplicateValueException(`Vehicle with  ${data.name} already exists.`);
      }
      this.logger.log('existing vehicle:',JSON.stringify(existingVehicle));
      const newVehicle =  await queryRunner.manager.create(Tblvehicle);
      newVehicle.name= data.name;
      if(data.email){
        const user = await queryRunner.manager.findOne(Tbluserinformation, { where: { email: data.email } });
        if(!user){
          throw new NotFoundException(`User ${data.email} not found.`);
        }
        newVehicle.user= user;
      }
      if(data.imei){
        const device =await queryRunner.manager.findOne(Tblgpsdevice, { where: { imei : data.imei } });
        if(!device){
          throw new NotFoundException(`Device ${data.imei} not found.`);
        }
        newVehicle.device=device;
      }
      if(data.vehicleType){
        const vehicleType =await queryRunner.manager.findOne(Tblvehicletype, { where: { id : data.vehicleType } });
        if(!vehicleType){
          throw new NotFoundException(`Vehicle Type ${data.imei} not found.`);
        }
        newVehicle.vehicleType=vehicleType;
      }
      this.logger.log('new vehicle:', JSON.stringify(newVehicle));
      const createdVehicle= await queryRunner.manager.save(newVehicle);
      await queryRunner.commitTransaction();
      this.logger.log('created vehicle:', JSON.stringify(createdVehicle));
      return createdVehicle;
    } catch (error) {
      this.logger.error("createVehicle=>",error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async updateVehicle(id: number, data: AddEditVehicleDto): Promise<Tblvehicle> {
    this.logger.log('dto:', JSON.stringify(data));
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try { 
      const vehicle = await this.vehicleRepository.findOne({ where: { id: id }, relations: ['user','vehicleType','device'], });
      this.logger.log('found vehicle:', JSON.stringify(vehicle));
      if (!vehicle) {
        throw new NotFoundException('Vehicle not found');
      }
      vehicle.name= data.name;
      if( vehicle.user.email!== data.email){
        const user = await queryRunner.manager.findOne(Tbluserinformation, { where: { email: data.email } });
        if(!user){
          throw new NotFoundException(`User ${data.email} not found.`);
        }
        vehicle.user= user;
        this.logger.log('user updated....');
      }
      if( vehicle.device?.imei!==data.imei){
        const device =await queryRunner.manager.findOne(Tblgpsdevice, { where: { imei : data.imei } });
        if(!device){
          throw new NotFoundException(`Device ${data.imei} not found.`);
        }
        vehicle.device=device;
        this.logger.log('device updated....');
      }
      if(vehicle.vehicleType?.id!==data.vehicleType){
        const vehicleType =await queryRunner.manager.findOne(Tblvehicletype, { where: { id : data.vehicleType } });
        if(!vehicleType){
          throw new NotFoundException(`Vehicle Type ${data.imei} not found.`);
        }
        vehicle.vehicleType=vehicleType;
      }
      await queryRunner.startTransaction();
      await queryRunner.manager.save(vehicle);
      await queryRunner.commitTransaction();
      return vehicle;
    } catch (error) {
      this.logger.log('service error:', error.message);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  
}



