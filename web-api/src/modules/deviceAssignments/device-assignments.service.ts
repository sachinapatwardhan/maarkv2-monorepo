import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Tblappinfo,
  Tbldeviceagentretailer,
  Tblgpsdevice,
  Tbluserinformation,
} from '@bugz-mono/shared-database';
import {
  CreateDeviceAssignmentDto,
  DeviceAssignmentImportResultDto,
  DeviceAssignmentImportRowResultDto,
  DeviceAssignmentListItemDto,
  DeviceAssignmentListQueryDto,
  DeviceAssignmentStatus,
} from '@bugz-mono/shared-dtos';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Brackets,
  DataSource,
  FindOptionsWhere,
  IsNull,
  Not,
  Repository,
} from 'typeorm';
import * as XLSX from 'xlsx';

type Actor = {
  userId: number;
  username: string;
};

type ActorContext = {
  userId: number;
  username: string;
  appId?: number | null;
  appName?: string | null;
  roleNames: string[];
  isSuperAdmin: boolean;
};

type AppScope = {
  id: number;
  name: string;
};

@Injectable()
export class DeviceAssignmentsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblappinfo)
    private readonly appRepository: Repository<Tblappinfo>,
    @InjectRepository(Tbldeviceagentretailer)
    private readonly assignmentRepository: Repository<Tbldeviceagentretailer>,
    @InjectRepository(Tblgpsdevice)
    private readonly deviceRepository: Repository<Tblgpsdevice>,
    @InjectRepository(Tbluserinformation)
    private readonly userRepository: Repository<Tbluserinformation>
  ) {}

  async getDevices(
    query: DeviceAssignmentListQueryDto,
    actor: Actor
  ): Promise<{ result: DeviceAssignmentListItemDto[]; total: number }> {
    const actorContext = await this.getActorContext(actor.userId);
    const scope = await this.resolveAppScope(
      actorContext,
      query.appId,
      query.appName
    );

    const page = Number(query.page ?? 1);
    const pageSize = Number(query.pageSize ?? 25);
    const selectedAgentId = query.agentId ? Number(query.agentId) : undefined;
    const assignmentStatus =
      query.assignmentStatus ?? DeviceAssignmentStatus.ALL;

    const qb = this.deviceRepository
      .createQueryBuilder('device')
      .leftJoinAndSelect('device.app', 'app')
      .leftJoinAndSelect('device.simDetail', 'simDetail')
      .leftJoinAndSelect('simDetail.telCo', 'telCo')
      .where('device.idApp = :appId', { appId: scope.id });

    if (query.search?.trim()) {
      const search = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        new Brackets((subQb) => {
          subQb
            .where('LOWER(device.deviceId) LIKE :search', { search })
            .orWhere('LOWER(device.imei) LIKE :search', { search })
            .orWhere('LOWER(device.type) LIKE :search', { search })
            .orWhere('LOWER(device.version) LIKE :search', { search })
            .orWhere('LOWER(device.createdBy) LIKE :search', { search })
            .orWhere('LOWER(simDetail.serialNum) LIKE :search', { search })
            .orWhere('LOWER(simDetail.phoneNum) LIKE :search', { search })
            .orWhere('LOWER(telCo.name) LIKE :search', { search });
        })
      );
    }

    this.applyAssignmentStatusFilter(qb, assignmentStatus, selectedAgentId);
    this.applySort(qb, query.sortField, query.sortDirection);

    const total = await qb.getCount();
    const devices = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getMany();

    const assignments = await this.loadLatestAssignments(
      devices.map((device) => device.deviceId as string)
    );

    const result = devices.map((device) =>
      this.mapListItem(device, assignments.get(device.deviceId as string), selectedAgentId)
    );

    return { result, total };
  }

  async autocompleteAgents(
    query: { search?: string; appId?: number; appName?: string },
    actor: Actor
  ): Promise<{ result: any[]; total: number }> {
    const actorContext = await this.getActorContext(actor.userId);
    const scope = await this.resolveAppScope(
      actorContext,
      query.appId,
      query.appName
    );

    const qb = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.userRoles', 'userRole')
      .leftJoinAndSelect('userRole.role', 'role')
      .leftJoinAndSelect('user.app', 'app')
      .where('user.idApp = :appId', { appId: scope.id })
      .andWhere('role.roleName = :roleName', { roleName: 'Sales Agent' })
      .orderBy('user.username', 'ASC')
      .take(20);

    if (query.search?.trim()) {
      const search = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        new Brackets((subQb) => {
          subQb
            .where('LOWER(user.username) LIKE :search', { search })
            .orWhere('LOWER(user.email) LIKE :search', { search })
            .orWhere('LOWER(user.profileName) LIKE :search', { search });
        })
      );
    }

    const users = await qb.getMany();
    return {
      total: users.length,
      result: users.map((user) => ({
        id: user.id,
        username: user.username,
        email: user.email,
        profileName: user.profileName,
        idApp: user.idApp,
        appName: user.app?.appName,
      })),
    };
  }

  async assignDevice(dto: CreateDeviceAssignmentDto, actor: Actor) {
    const actorContext = await this.getActorContext(actor.userId);
    const scope = await this.resolveAppScope(actorContext, dto.appId, dto.appName);

    const device = await this.deviceRepository.findOne({
      where: {
        deviceId: dto.deviceId,
        idApp: scope.id,
      },
    });
    if (!device) {
      throw new NotFoundException('Device was not found in the selected app.');
    }

    const agent = await this.findSalesAgentById(dto.agentId, scope.id);
    const existingAssignment = await this.assignmentRepository.findOne({
      where: {
        deviceId: dto.deviceId,
      },
      order: {
        id: 'DESC',
      },
    });
    if (existingAssignment) {
      if (existingAssignment.retailerId || existingAssignment.activatedDatetime) {
        throw new ConflictException(
          'Device has already progressed to retailer activation.'
        );
      }
      throw new ConflictException('Device is already assigned.');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.update(
        Tblgpsdevice,
        { deviceId: dto.deviceId, idApp: scope.id },
        { idSalesAgent: agent.id }
      );

      const assignment = queryRunner.manager.create(Tbldeviceagentretailer, {
        agentId: agent.id,
        deviceId: dto.deviceId,
        createdDatetime: new Date(),
        lastModifiedDatetime: new Date(),
      });

      const savedAssignment = await queryRunner.manager.save(assignment);
      await queryRunner.commitTransaction();

      return {
        deviceId: dto.deviceId,
        agentId: agent.id,
        agentUsername: agent.username,
        assignmentId: savedAssignment.id,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async unassignDevice(
    dto: { deviceId: string; agentId: number; appId?: number },
    actor: Actor
  ) {
    const actorContext = await this.getActorContext(actor.userId);
    const scope = await this.resolveAppScope(actorContext, dto.appId);

    const device = await this.deviceRepository.findOne({
      where: {
        deviceId: dto.deviceId,
        idApp: scope.id,
      },
    });
    if (!device) {
      throw new NotFoundException('Device was not found in the selected app.');
    }

    const assignment = await this.assignmentRepository.findOne({
      where: {
        deviceId: dto.deviceId,
        agentId: dto.agentId,
      },
      order: {
        id: 'DESC',
      },
    });
    if (!assignment) {
      throw new NotFoundException('Assignment was not found.');
    }
    if (assignment.retailerId || assignment.activatedDatetime) {
      throw new ConflictException(
        'Device cannot be unassigned after retailer activation.'
      );
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.update(
        Tblgpsdevice,
        { deviceId: dto.deviceId, idApp: scope.id },
        { idSalesAgent: null }
      );
      await queryRunner.manager.delete(Tbldeviceagentretailer, {
        id: assignment.id,
      });
      await queryRunner.commitTransaction();
      return {
        deviceId: dto.deviceId,
        agentId: dto.agentId,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async importAssignments(
    file: Express.Multer.File,
    scopeInput: { appId?: number; appName?: string },
    actor: Actor
  ): Promise<DeviceAssignmentImportResultDto> {
    const actorContext = await this.getActorContext(actor.userId);
    const scope = await this.resolveAppScope(
      actorContext,
      scopeInput.appId,
      scopeInput.appName
    );

    const workbook = XLSX.read(file.buffer, { type: 'buffer', raw: false });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new BadRequestException('The uploaded file is empty.');
    }

    const sheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json<(string | number)[]>(sheet, {
      header: 1,
      raw: false,
      blankrows: false,
    });
    if (!rows.length) {
      throw new BadRequestException('The uploaded file is empty.');
    }

    const headers = (rows[0] ?? []).map((value) =>
      String(value ?? '').trim()
    );
    if (headers[0] !== 'IMEI' || headers[1] !== 'Assign To Username') {
      throw new BadRequestException(
        'Template headers must be IMEI and Assign To Username.'
      );
    }

    const bodyRows = rows.slice(1);
    if (!bodyRows.length) {
      throw new BadRequestException('At least one data row is required.');
    }

    const results: DeviceAssignmentImportRowResultDto[] = [];
    const seenImeis = new Set<string>();
    let successCount = 0;

    for (let index = 0; index < bodyRows.length; index += 1) {
      const row = bodyRows[index] ?? [];
      const rowNumber = index + 2;
      const imei = String(row[0] ?? '').trim();
      const agentUsername = String(row[1] ?? '').trim();

      if (!imei && !agentUsername) {
        results.push({
          rowNumber,
          imei,
          agentUsername,
          status: 'SKIPPED',
          message: 'Empty row skipped.',
        });
        continue;
      }

      if (!imei || !agentUsername) {
        results.push({
          rowNumber,
          imei,
          agentUsername,
          status: 'FAILED',
          message: 'IMEI and Assign To Username are required.',
        });
        continue;
      }

      if (seenImeis.has(imei)) {
        results.push({
          rowNumber,
          imei,
          agentUsername,
          status: 'FAILED',
          message: 'Duplicate IMEI detected in the same file.',
        });
        continue;
      }
      seenImeis.add(imei);

      try {
        const device = await this.deviceRepository.findOne({
          where: {
            imei,
            idApp: scope.id,
          },
        });
        if (!device?.deviceId) {
          throw new NotFoundException(
            'Device was not found in the selected app.'
          );
        }

        const agent = await this.findSalesAgentByUsername(agentUsername, scope.id);
        await this.assignDevice(
          {
            deviceId: device.deviceId,
            agentId: agent.id as number,
            appId: scope.id,
          },
          actor
        );

        successCount += 1;
        results.push({
          rowNumber,
          imei,
          deviceId: device.deviceId,
          agentUsername,
          status: 'SUCCESS',
          message: 'Assigned successfully.',
        });
      } catch (error) {
        results.push({
          rowNumber,
          imei,
          agentUsername,
          status: 'FAILED',
          message: error instanceof Error ? error.message : 'Import failed.',
        });
      }
    }

    return {
      totalRows: bodyRows.length,
      successCount,
      failureCount: results.filter((item) => item.status === 'FAILED').length,
      results,
    };
  }

  async generateTemplate(): Promise<Buffer> {
    const worksheet = XLSX.utils.aoa_to_sheet([['IMEI', 'Assign To Username']]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'AssignDeviceTemplate');
    return XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
  }

  private applyAssignmentStatusFilter(
    qb: any,
    assignmentStatus: DeviceAssignmentStatus,
    selectedAgentId?: number
  ) {
    switch (assignmentStatus) {
      case DeviceAssignmentStatus.UNASSIGNED:
        qb.andWhere(
          `NOT EXISTS (
            SELECT 1
            FROM tbldeviceagentretailer dar
            WHERE dar.deviceId = device.deviceId
          )`
        );
        break;
      case DeviceAssignmentStatus.ACTIVATED:
        qb.andWhere(
          `EXISTS (
            SELECT 1
            FROM tbldeviceagentretailer dar
            WHERE dar.deviceId = device.deviceId
              AND (dar.retailerId IS NOT NULL OR dar.activatedDatetime IS NOT NULL)
          )`
        );
        break;
      case DeviceAssignmentStatus.ASSIGNED_TO_SELECTED_AGENT:
        if (!selectedAgentId) {
          qb.andWhere('1 = 0');
          return;
        }
        qb.andWhere(
          `EXISTS (
            SELECT 1
            FROM tbldeviceagentretailer dar
            WHERE dar.deviceId = device.deviceId
              AND dar.agentId = :selectedAgentId
              AND dar.retailerId IS NULL
              AND dar.activatedDatetime IS NULL
          )`,
          { selectedAgentId }
        );
        break;
      case DeviceAssignmentStatus.ASSIGNED_TO_OTHER_AGENT:
        if (!selectedAgentId) {
          qb.andWhere(
            `EXISTS (
              SELECT 1
              FROM tbldeviceagentretailer dar
              WHERE dar.deviceId = device.deviceId
                AND dar.retailerId IS NULL
                AND dar.activatedDatetime IS NULL
            )`
          );
          return;
        }
        qb.andWhere(
          `EXISTS (
            SELECT 1
            FROM tbldeviceagentretailer dar
            WHERE dar.deviceId = device.deviceId
              AND dar.agentId <> :selectedAgentId
              AND dar.retailerId IS NULL
              AND dar.activatedDatetime IS NULL
          )`,
          { selectedAgentId }
        );
        break;
      default:
        break;
    }
  }

  private applySort(qb: any, sortField?: string, sortDirection?: string) {
    const sortMap: Record<string, string> = {
      appName: 'app.appName',
      createdAt: 'device.createdDate',
      deviceId: 'device.deviceId',
      imei: 'device.imei',
      telcoName: 'telCo.name',
      type: 'device.type',
    };
    const sortColumn = sortMap[sortField ?? ''] ?? 'device.createdDate';
    qb.orderBy(sortColumn, sortDirection === 'ASC' ? 'ASC' : 'DESC');
  }

  private async loadLatestAssignments(deviceIds: string[]) {
    const assignmentMap = new Map<string, Tbldeviceagentretailer>();
    if (!deviceIds.length) {
      return assignmentMap;
    }

    const assignments = await this.assignmentRepository
      .createQueryBuilder('assignment')
      .leftJoinAndSelect('assignment.agent', 'agent')
      .where('assignment.deviceId IN (:...deviceIds)', { deviceIds })
      .orderBy('assignment.id', 'DESC')
      .getMany();

    for (const assignment of assignments) {
      if (assignment.deviceId && !assignmentMap.has(assignment.deviceId)) {
        assignmentMap.set(assignment.deviceId, assignment);
      }
    }
    return assignmentMap;
  }

  private mapListItem(
    device: Tblgpsdevice,
    assignment?: Tbldeviceagentretailer,
    selectedAgentId?: number
  ): DeviceAssignmentListItemDto {
    let assignmentStatus = DeviceAssignmentStatus.UNASSIGNED;

    if (assignment) {
      if (assignment.retailerId || assignment.activatedDatetime) {
        assignmentStatus = DeviceAssignmentStatus.ACTIVATED;
      } else if (selectedAgentId && assignment.agentId === selectedAgentId) {
        assignmentStatus = DeviceAssignmentStatus.ASSIGNED_TO_SELECTED_AGENT;
      } else {
        assignmentStatus = DeviceAssignmentStatus.ASSIGNED_TO_OTHER_AGENT;
      }
    }

    return {
      id: device.id,
      deviceId: device.deviceId,
      imei: device.imei,
      type: device.type,
      version: device.version,
      country: device.country,
      simSerial: device.simDetail?.serialNum,
      phoneNumber: device.simDetail?.phoneNum,
      telcoName: device.simDetail?.telCo?.name,
      appId: device.idApp,
      appName: device.app?.appName ?? device.appName,
      createdAt: device.createdDate,
      createdBy: device.createdBy,
      assignedAgent: assignment?.agent
        ? {
            id: assignment.agent.id,
            username: assignment.agent.username,
            email: assignment.agent.email,
            profileName: assignment.agent.profileName,
            idApp: assignment.agent.idApp,
          }
        : null,
      assignmentStatus,
      isAssignable: assignmentStatus === DeviceAssignmentStatus.UNASSIGNED,
    };
  }

  private async getActorContext(userId: number): Promise<ActorContext> {
    const actor = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.userRoles', 'userRole')
      .leftJoinAndSelect('userRole.role', 'role')
      .leftJoinAndSelect('user.app', 'app')
      .where('user.id = :userId', { userId })
      .getOne();

    if (!actor) {
      throw new NotFoundException('Actor was not found.');
    }

    const roleNames = actor.userRoles?.map((userRole) => userRole.role?.roleName).filter(Boolean) as string[];
    const isSuperAdmin = roleNames.includes('Super Admin');
    const isAdmin = roleNames.includes('Admin');

    if (!isSuperAdmin && !isAdmin) {
      throw new ForbiddenException('Only admins can manage device assignments.');
    }

    return {
      userId: actor.id as number,
      username: actor.username as string,
      appId: actor.idApp,
      appName: actor.app?.appName,
      roleNames,
      isSuperAdmin,
    };
  }

  private async resolveAppScope(
    actor: ActorContext,
    requestedAppId?: number | null,
    requestedAppName?: string | null
  ): Promise<AppScope> {
    if (!actor.isSuperAdmin) {
      if (requestedAppId && actor.appId && requestedAppId !== actor.appId) {
        throw new ForbiddenException('Cross-app assignment is not allowed.');
      }
      if (
        requestedAppName &&
        actor.appName &&
        requestedAppName.toLowerCase() !== actor.appName.toLowerCase()
      ) {
        throw new ForbiddenException('Cross-app assignment is not allowed.');
      }
      if (!actor.appId || !actor.appName) {
        throw new BadRequestException('Actor app context is missing.');
      }
      return { id: actor.appId, name: actor.appName };
    }

    let app: Tblappinfo | null = null;
    if (requestedAppId) {
      app = await this.appRepository.findOne({ where: { id: requestedAppId } });
    } else if (requestedAppName?.trim()) {
      app = await this.appRepository.findOne({
        where: { appName: requestedAppName.trim() },
      });
    } else if (actor.appId) {
      app = await this.appRepository.findOne({ where: { id: actor.appId } });
    }

    if (!app?.id || !app.appName) {
      throw new BadRequestException('A valid app context is required.');
    }

    return { id: app.id, name: app.appName };
  }

  private async findSalesAgentById(agentId: number, appId: number) {
    const agent = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.userRoles', 'userRole')
      .leftJoinAndSelect('userRole.role', 'role')
      .where('user.id = :agentId', { agentId })
      .andWhere('user.idApp = :appId', { appId })
      .andWhere('role.roleName = :roleName', { roleName: 'Sales Agent' })
      .getOne();

    if (!agent) {
      throw new NotFoundException(
        'Sales Agent was not found in the selected app.'
      );
    }

    return agent;
  }

  private async findSalesAgentByUsername(username: string, appId: number) {
    const agent = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.userRoles', 'userRole')
      .leftJoinAndSelect('userRole.role', 'role')
      .where('user.idApp = :appId', { appId })
      .andWhere('role.roleName = :roleName', { roleName: 'Sales Agent' })
      .andWhere(
        new Brackets((qb) => {
          qb.where('LOWER(user.username) = :username', {
            username: username.toLowerCase(),
          }).orWhere('LOWER(user.email) = :username', {
            username: username.toLowerCase(),
          });
        })
      )
      .getOne();

    if (!agent) {
      throw new NotFoundException(
        `Sales Agent "${username}" was not found in the selected app.`
      );
    }

    return agent;
  }
}
