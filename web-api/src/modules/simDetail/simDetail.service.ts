import {
  TblAuditLog,
  Tblgpsdevice,
  Tblsimdetails,
  Tbluserinformation,
  Tblvehicle,
} from '@bugz-mono/shared-database';
import {
  AddEditSimInfoDto,
  FilterCriteria,
  GetByIdDto,
  SimInfoDto,
  SimWarrantyReplaceDto,
  UpdateSimDetailDto,
} from '@bugz-mono/shared-dtos';
import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { AuditLogService } from '../auditLog/auditLog.service';
import { Tblsimreplace } from 'libs/shared-database/src/lib/entities/Tblsimreplace';

@Injectable()
export class SimDetailService extends GenericQueryService<Tblsimdetails> {
  private readonly logger = new Logger(SimDetailService.name);
  private alias = 'tblsimdetails';

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblsimdetails)
    readonly simDetailRepository: Repository<Tblsimdetails>,
    private readonly auditLogService: AuditLogService
  ) {
    super(simDetailRepository);
  }
  async getData() {
    return await { message: 'Hello from Sim Detail API' };
  }
  async getOne(dto: GetByIdDto): Promise<Tblsimdetails> {
    return await this.simDetailRepository
      .createQueryBuilder(this.alias)
      .where(`${this.alias}.id = :simId`, { simId: dto.id })
      .leftJoinAndSelect(`${this.alias}.telCo`, 'telCo')
      .getOne();
  }
  async getOneBySerial(serialNum: string): Promise<Tblsimdetails> {
    return await this.simDetailRepository
      .createQueryBuilder(this.alias)
      .where(`${this.alias}.serialNum = :serialNum`, { serialNum: serialNum })
      .leftJoinAndSelect(`${this.alias}.telCo`, 'telCo')
      .getOne();
  }
  async getAll(
    filtersJson?: string,
    paginationJson?: string
  ): Promise<{ result?: any[]; total: number }> {
    try {
      const queryBuilder = await this.simDetailRepository
        .createQueryBuilder(this.alias)
        .leftJoinAndSelect(`${this.alias}.telCo`, 'telCo')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect(`${this.alias}.gpsdevice`, 'gpsdevice')
        .leftJoinAndSelect(`gpsdevice.vehicle`, 'vehicle')
        .leftJoinAndSelect(`vehicle.user`, 'user')
        .orderBy(`${this.alias}.createdDate`, 'DESC');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);
      const total = await queryBuilder.getCount();

      const pagination: Pagination = paginationJson
        ? JSON.parse(paginationJson)
        : { page: 1, limit: 10 };
      this.applyPagination(queryBuilder, pagination);
      const result = await queryBuilder.getMany();

      const sims: SimInfoDto[] = await result.map((entity) => {
        return {
          id: entity.id,
          serialNum: entity.serialNum,
          phoneNum: entity.phoneNum,
          createdDate: entity.createdDate,
          createdBy: entity.createdBy,
          idTelCo: entity.idTelCo,
          status: entity.status,
          startDate: entity.startDate,
          statusColor: entity.statusColor,
          app: { id: entity.app?.id, name: entity.app?.appName },
          telCo: {
            id: entity.telCo?.id,
            name: entity.telCo?.name,
            tag: entity.telCo?.type,
          },
          device: {
            id: entity.gpsdevice?.id,
            name: entity.gpsdevice?.imei,
            key: entity.gpsdevice?.deviceId,
            tag: entity.gpsdevice?.company,
          },
          vehicle: {
            id: entity.gpsdevice?.vehicle?.id,
            name: entity.gpsdevice?.vehicle?.name,
            key: entity.gpsdevice?.vehicle?.user?.email,
            css: entity.gpsdevice?.vehicle?.statusColor,
          },
        };
      });

      return { result: sims, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getList(
    filtersJson?: string
  ): Promise<{ result: any[]; total: number }> {
    try {
      const queryBuilder = await this.simDetailRepository
        .createQueryBuilder(this.alias)
        .leftJoinAndSelect(`${this.alias}.telCo`, 'telCo')
        .orderBy(`${this.alias}.serialNum`, 'ASC');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);
      const total = await queryBuilder.getCount();
      const result = await queryBuilder.getMany();
      return { result, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async updateSimDetail(
    id: number,
    updateDto: UpdateSimDetailDto
  ): Promise<Tblsimdetails> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const simDetail = await queryRunner.manager.findOne(Tblsimdetails, {
        where: { id },
      });
      if (!simDetail) {
        throw new NotFoundException(`SimDetail with ID ${id} not found.`);
      }
      this.logger.log('sim details', JSON.stringify(simDetail));
      Object.assign(simDetail, updateDto);
      const updatedSimDetail = await queryRunner.manager.save(simDetail);
      await queryRunner.commitTransaction();
      this.logger.log('updated details', JSON.stringify(updatedSimDetail));
      return updatedSimDetail;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('updateSimDetail=>', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async createSIM(
    dto: AddEditSimInfoDto,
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
      const duplicateSim = await runner.manager.findOne(Tblsimdetails, {
        where: { serialNum: dto.serialNum },
      });
      if (duplicateSim) {
        throw new ConflictException('Serial number is already in use.');
      }
      const creator = await runner.manager.findOne(Tbluserinformation, {
        where: { id: userId },
      });
      const newSIM = runner.manager.create(Tblsimdetails, dto);
      newSIM.createdBy = creator.username;
      newSIM.createdDate = new Date();
      const newlyCreatedSIM = await runner.manager.save(newSIM);
      const auditLog: TblAuditLog = {
        createdby: creator.username,
        createddate: new Date(),
        type: 'SaveSIM',
        message: `SIM created id: ${newlyCreatedSIM.id} serial: ${newlyCreatedSIM.serialNum}`,
      };
      const result = await this.auditLogService.create(auditLog, runner);
      if (!result.success) {
        return { success: result.success, message: result.error.message };
      }
      if (ownTransaction) await runner.commitTransaction();
      return newlyCreatedSIM;
    } catch (error) {
      if (ownTransaction) await runner.rollbackTransaction();
      this.logger.error('createGeneralInfo=>', error);
      throw error;
    } finally {
      if (ownTransaction) await runner.release();
    }
  }
  async updateSIM(
    dto: AddEditSimInfoDto,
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
      const updator = await runner.manager.findOne(Tbluserinformation, {
        where: { id: userId },
      });
      if (!updator) {
        throw new NotFoundException('updater not found');
      }
      const sim = await runner.manager.findOne(Tblsimdetails, {
        where: { id: dto.id, serialNum: dto.serialNum },
      });
      if (!sim) {
        throw new NotFoundException('SIM not found');
      }
      sim.phoneNum = dto.phoneNum;
      sim.status = dto.status;
      sim.idTelCo = dto.idTelCo;
      sim.idApp = dto.idApp;
      sim.modifiedBy = updator.username;
      sim.modifiedDate = new Date();
      const updatedSIM = await runner.manager.save<Tblsimdetails>(sim);
      const auditLog: TblAuditLog = {
        createdby: updator.username,
        createddate: new Date(),
        type: 'UpdateSIM',
        message: `SIM update id: ${updatedSIM.id} serial: ${updatedSIM.serialNum}`,
      };

      const result = await this.auditLogService.create(auditLog, runner);
      if (!result.success) {
        return { success: result.success, message: result.error.message };
      }
      if (ownTransaction) await runner.commitTransaction();
      return updatedSIM;
    } catch (error) {
      if (ownTransaction) await runner.rollbackTransaction();
      this.logger.error('updateGeneralInfo=>', error);
      throw error;
    } finally {
      if (ownTransaction) await runner.release();
    }
  }

  async saveSimReplaceMDetail(
    dto: SimWarrantyReplaceDto,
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
      const updator = await runner.manager.findOne(Tbluserinformation, {
        where: { id: userId },
      });
      if (!updator) {
        throw new NotFoundException('updater not found');
      }
      const oldSim = await runner.manager.findOne(Tblsimdetails, {
        where: { serialNum: dto.oldSim },
      });
      if (!oldSim) {
        throw new NotFoundException('Old SIM not exist...');
      }
      const newSim = await runner.manager.findOne(Tblsimdetails, {
        where: { serialNum: dto.newSim },
      });
      if (!newSim) {
        throw new NotFoundException('New SIM not exist...');
      }
      const simReplace = runner.manager.create(Tblsimreplace, {
        oldSim: dto.oldSim,
        newSim: dto.newSim,
        CreatedBy: updator.username,
        idApp: updator.idApp,
        CreatedDate: new Date(),
      });
      await runner.manager.save(Tblsimreplace, simReplace);
      const oldGpsDevice = await runner.manager.findOne(Tblgpsdevice, {
        where: { idSim: oldSim.id },
      });
      if (!oldGpsDevice) {
        throw new NotFoundException('Old SIM not exist in Gps Device...');
      }

      // Detach new SIM from any existing GPS device
      const newGpsDevice = await runner.manager.findOne(Tblgpsdevice, {
        where: { idSim: newSim.id },
      });

      if (newGpsDevice) {
        newGpsDevice.idSim = null;
        await runner.manager.save(Tblgpsdevice, newGpsDevice);
      }

      // Attach new SIM to old GPS device
      oldGpsDevice.idSim = newSim.id;
      await runner.manager.save(Tblgpsdevice, oldGpsDevice);

      // Mark old SIM as Spoil
      oldSim.status = 'Spoil';
      oldSim.spoilDate = new Date();
      oldSim.modifiedBy = updator.username;
      oldSim.modifiedDate = new Date();

      await runner.manager.save(Tblsimdetails, oldSim);

      // Activate new SIM
      newSim.startDate = new Date();
      newSim.status = null;
      newSim.spoilDate = null;
      newSim.modifiedBy = updator.username;
      newSim.modifiedDate = new Date();

      await runner.manager.save(Tblsimdetails, newSim);

      const auditLog: TblAuditLog = {
        createdby: updator.username,
        createddate: new Date(),
        type: 'ReplaceSIM',
        message: `SIM replaced old:${dto.oldSim} new:${dto.newSim}`,
      };

      const auditResult = await this.auditLogService.create(auditLog, runner);
      if (!auditResult.success) {
        return { success: false, message: auditResult.error.message };
      }

      if (ownTransaction) await runner.commitTransaction();

      return {
        success: true,
        message: 'New SIM replace successfully...',
      };
    } catch (error) {
      if (ownTransaction) await runner.rollbackTransaction();
      this.logger.error('saveSimReplaceMDetail =>', error);
      return {
        success: false,
        message:
          error?.response?.message || error.message || 'Something went wrong',
      };
    } finally {
      if (ownTransaction) await runner.release();
    }
  }
}
