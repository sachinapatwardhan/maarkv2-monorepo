import {
  Injectable,
  Logger,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GenericQueryService } from '../../services/generic-query.service';
import {
  Tbldeviceagentretailer,
  TblEmailSettingSys,
  Tblgpsdevice,
  Tbllicencemanager,
  Tblorderservice,
  Tblorderserviceitem,
  Tbluserinformation,
  Tblvehicle,
} from '@bugz-mono/shared-database';
import {
  DataSource,
  In,
  QueryRunner,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FilterCriteria,
  LicenceExcelInfoDto,
  LicenceInfoDto,
  PropertyFilter,
  RenewLicenceRequestDto,
  SendRenewEmailDto,
  SingleResponseDto,
} from '@bugz-mono/shared-dtos';
import { Pagination } from '@bugz-mono/shared-interfaces';
import * as XLSX from 'xlsx';
import { join } from 'path';
import {
  generateRandomFileName,
  replacePlaceholders,
} from '../../services/utilities';
import * as nodemailer from 'nodemailer';
import { EmailTemplateService } from '../emailTemplate/emailTemplate.service';
import { AuditLogService } from '../auditLog/auditLog.service';

@Injectable()
export class BillingsService extends GenericQueryService<Tbllicencemanager> {
  private readonly logger = new Logger(BillingsService.name);
  private alias = 'tbllicencemanager';
  excelColumns = ['IMEI', 'SIMSerialnumber', 'SIMPhoneno', 'Version'];

  private computeLicenceStatus(expiryDate?: Date | string | null): string {
    if (!expiryDate) return 'undefined';
    const expiry =
      expiryDate instanceof Date ? expiryDate : new Date(expiryDate);
    if (!Number.isFinite(expiry.getTime())) return 'undefined';

    const today = new Date();
    const timeDiff = expiry.getTime() - today.getTime();
    const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    if (days <= 0) return 'Expired';
    if (days <= 30) return 'ExpiringSoon';
    return 'Active';
  }

  private generateOrderNumber(): string {
    const random = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `BILLNO${random}${Date.now()}`;
  }

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tbllicencemanager)
    private readonly licenceRepository: Repository<Tbllicencemanager>,
    @InjectRepository(TblEmailSettingSys)
    private readonly emailSettingRepository: Repository<TblEmailSettingSys>,
    private readonly emailTemplateService: EmailTemplateService,
    private readonly auditLogService: AuditLogService,
    private readonly configService: ConfigService
  ) {
    super(licenceRepository);
  }

  private smtpPort(): number {
    const raw =
      this.configService.get<string | number>('SMTPport') ??
      this.configService.get<string | number>('SMTP_PORT') ??
      465;
    const port = Number(raw);
    return Number.isFinite(port) && port > 0 ? port : 465;
  }

  private smtpSecure(port: number): boolean {
    const raw =
      this.configService.get<string>('SMTPsecure') ??
      this.configService.get<string>('SMTP_SECURE');

    if (raw == null) return port === 465;
    return raw === 'true' || raw === '1';
  }

  private async sendEmailUsingSmtpSettings(
    settings: TblEmailSettingSys,
    mail: { from: string; to: string; subject: string; html: string }
  ): Promise<void> {
    const port = this.smtpPort();
    const secure = this.smtpSecure(port);

    const transporter = nodemailer.createTransport({
      service: settings.smtpService || undefined,
      host: settings.smtpHost || undefined,
      port,
      secure,
      auth: {
        user: settings.smtpUser,
        pass: settings.smtpPass,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    await transporter.sendMail(mail);
  }

  async sendRenewEmail(
    dto: SendRenewEmailDto,
    actor: { userId: number; username: string }
  ): Promise<SingleResponseDto<any>> {
    if (
      !dto ||
      !Array.isArray(dto.lstRenewalList) ||
      dto.lstRenewalList.length === 0
    ) {
      throw new BadRequestException('lstRenewalList is required');
    }

    const template = await this.emailTemplateService.getByName(
      'Renew Device Email'
    );
    if (!template) {
      return {
        success: false,
        message: 'Please Add Renew Device Email Template.',
      };
    }

    const grouped = new Map<
      string,
      {
        idUser: number;
        idApp: number;
        email: string;
        appName: string;
        vehicles: {
          vehicleName?: string;
          deviceId?: string;
          expiryDate?: string;
        }[];
      }
    >();

    for (const row of dto.lstRenewalList) {
      const idUser = Number(row?.idUser);
      const idApp = Number(row?.idApp ?? dto.idApp);
      const email = (row?.email ?? '').toString();
      const appName = (row?.appName ?? '').toString();

      if (!Number.isFinite(idUser) || idUser <= 0) continue;
      if (!Number.isFinite(idApp) || idApp <= 0) continue;
      if (!email) continue;

      const key = `${idUser}#${idApp}`;
      const existing = grouped.get(key);

      const vehicle = {
        vehicleName: row?.vehicleName,
        deviceId: row?.deviceId,
        expiryDate: row?.expiryDate,
      };

      if (existing) {
        existing.vehicles.push(vehicle);
      } else {
        grouped.set(key, {
          idUser,
          idApp,
          email,
          appName,
          vehicles: [vehicle],
        });
      }
    }

    const groups = Array.from(grouped.values());
    if (groups.length === 0) {
      throw new BadRequestException('No valid renewal rows found.');
    }

    const appIds = Array.from(new Set(groups.map((g) => g.idApp)));
    const settings = await this.emailSettingRepository.find({
      where: { idApp: In(appIds) },
    });

    const failures: Array<{ idApp: number; email: string; error: string }> = [];
    let sentCount = 0;

    for (const g of groups) {
      const smtp = settings.find((s) => s.idApp === g.idApp);
      if (!smtp) {
        failures.push({
          idApp: g.idApp,
          email: g.email,
          error: `Email settings not found for IdApp=${g.idApp}`,
        });
        continue;
      }

      const orderDetail = g.vehicles
        .map((v, idx) => {
          const vehicleName = v.vehicleName ?? '';
          const deviceId = v.deviceId ?? '';
          const expiryDate = v.expiryDate ?? '';
          return (
            '<div>&nbsp;</div>' +
            '<div>' +
            String(idx + 1) +
            '.<span style="white-space:pre"> </span>' +
            vehicleName +
            ' (' +
            deviceId +
            ') -&gt; ' +
            expiryDate +
            '</div>' +
            '<div>-----------------------------------------</div>'
          );
        })
        .join('');

      const html = replacePlaceholders(template.emailBody ?? '', {
        Email: g.email,
        AppName: g.appName,
        OrderDetail: orderDetail,
      });

      const from =
        smtp.defaultEmailFrom || template.emailFrom || smtp.smtpUser || '';
      const subject = template.emailSubject ?? 'Renew Device Email';

      try {
        await this.sendEmailUsingSmtpSettings(smtp, {
          from,
          to: g.email,
          subject,
          html,
        });

        sentCount += 1;
        await this.auditLogService.create({
          type: 'Renew Device Email',
          createdby: actor?.username,
          message: `Renew Device Email Send: (${g.email})`,
        });
      } catch (error: any) {
        failures.push({
          idApp: g.idApp,
          email: g.email,
          error: error?.message || error?.toString?.() || 'Unknown error',
        });
      }
    }

    if (failures.length > 0) {
      return {
        success: false,
        message: `Email sending failed for ${failures.length} recipient(s).`,
        data: {
          result: {
            sentCount,
            failureCount: failures.length,
            failures,
          },
        },
      };
    }

    return {
      success: true,
      message: 'Email Send to Customer Successfully.',
      data: { result: { sentCount } },
    };
  }

  private toNumber(value: unknown, fallback = 0): number {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  private renewalTypeToMonths(renewalType?: string | null): number {
    switch (renewalType) {
      case 'Monthly':
        return 1;
      case 'Quarterly':
        return 3;
      case 'Yearly':
        return 12;
      default:
        return 0;
    }
  }

  private addMonths(date: Date, months: number): Date {
    const next = new Date(date);
    next.setMonth(next.getMonth() + months);
    return next;
  }

  private throwWithData(message: string, data?: unknown): never {
    const error: any = new Error(message);
    error.data = data;
    throw error;
  }

  async saveOrderServiceRenew(
    dto: RenewLicenceRequestDto,
    actor: { userId: number; username: string },
    queryRunner?: QueryRunner
  ): Promise<SingleResponseDto<any>> {
    const runner = queryRunner || this.dataSource.createQueryRunner();
    let ownTransaction = false;

    if (!queryRunner) {
      await runner.connect();
      await runner.startTransaction();
      ownTransaction = true;
    }

    try {
      if (!dto || !Array.isArray(dto.lstProduct) || dto.lstProduct.length === 0)
        throw new BadRequestException('lstProduct is required');

      const actorUser = await runner.manager.findOne(Tbluserinformation, {
        where: { id: actor?.userId },
      });
      if (!actorUser) throw new UnauthorizedException('Token');

      const customer = await runner.manager.findOne(Tbluserinformation, {
        where: { id: dto.idUser },
      });
      if (!customer) throw new BadRequestException('Customer not found.');

      const now = new Date();
      const rawDeviceIds = dto.lstProduct
        .map((p) => p?.deviceId)
        .filter(
          (x): x is string => typeof x === 'string' && x.trim().length > 0
        );
      const deviceIds = Array.from(new Set(rawDeviceIds));

      if (deviceIds.length === 0)
        throw new BadRequestException('DeviceId is required.');

      const agentLinks = await runner.manager.find(Tbldeviceagentretailer, {
        where: { deviceId: In(deviceIds) },
      });
      const agentDeviceIds = new Set(
        agentLinks.map((x) => x.deviceId).filter(Boolean) as string[]
      );
      const notAgentOrDistributorDevices = deviceIds.filter(
        (id) => !agentDeviceIds.has(id)
      );
      if (notAgentOrDistributorDevices.length > 0) {
        this.throwWithData(
          'Contact Admin Error : 1001',
          notAgentOrDistributorDevices
        );
      }

      const gpsDevices = await runner.manager.find(Tblgpsdevice, {
        where: { deviceId: In(deviceIds) },
        relations: ['simDetail'],
      });

      const foundDeviceIds = new Set(
        gpsDevices.map((d) => d.deviceId).filter(Boolean) as string[]
      );
      const missingDevices = deviceIds.filter((id) => !foundDeviceIds.has(id));
      if (missingDevices.length > 0) {
        this.throwWithData(
          'Please contact admin. Device error: 1002',
          missingDevices
        );
      }

      const terminateDevices: string[] = [];
      for (const device of gpsDevices) {
        if (device.status === 'Spoil' || device.status === 'Terminate') {
          throw new BadRequestException(
            'Please contact admin. Device error: 1002'
          );
        }

        if (!device.simDetail) {
          throw new BadRequestException(
            'Please contact admin. Sim problem: 1003'
          );
        }

        if (device.simDetail.status === 'Terminate') {
          if (device.deviceId) terminateDevices.push(device.deviceId);
        }
      }
      if (terminateDevices.length > 0) {
        throw new BadRequestException(
          `Sim(s) are terminate for ${terminateDevices.join(',')} deevices. ` +
            `First replace that sim then try to renew it.`
        );
      }

      let orderTotal = this.toNumber(dto.orderTotal, 0);
      for (const product of dto.lstProduct) {
        orderTotal += this.toNumber(product?.renewPrice, 0);
      }

      const orderNumber = this.generateOrderNumber();
      const orderNotes = deviceIds.join(',');
      const shippAddress1 = null;

      const order = runner.manager.create(Tblorderservice, {
        customerId: dto.idUser,
        createdOnUtc: now,
        merchantId: 0,
        purchaseOrderNumber: orderNumber,
        customerCurrencyCode: 'MYR / Rs',
        settlementCur: 'MYR / Rs',
        orderTotal: orderTotal,
        orderNotes: orderNotes,
        orderStatusId: 2,
        subscriptionTransactionId: dto.idApp ?? null,
        shippingStatusId: 0,
        paymentMethodSystemName: 'CASH',
        customerTaxDisplayTypeId: 0,
        orderSubtotalInclTax: orderTotal,
        orderSubtotalExclTax: orderTotal,
        orderSubTotalDiscountInclTax: 0,
        orderSubTotalDiscountExclTax: 0,
        orderShippingInclTax: 0,
        orderShippingExclTax: 0,
        taxRates: 0,
        orderTax: 0,
        orderDiscount: 0,
        refundedAmount: 0,
        rewardPointsWereAdded: 0,
        customerLanguageId: 0,
        affiliateId: 0,
        allowStoringCreditCardNumber: false,
        createdBy: actor.username,
        deleted: false,
        shippAddress1: shippAddress1,
        authorizationTransactionResult: 'Success',
        terms: dto.remark ?? null,
        remark: dto.remark ?? null,
        modifiedDate: now,
        courier: actor.username,
      });

      const savedOrder = await runner.manager.save(Tblorderservice, order);
      if (!savedOrder?.id) {
        throw new BadRequestException(
          'Order could not created. Try again later.'
        );
      }

      const orderItems = dto.lstProduct.map((product) => {
        const unitPrice = this.toNumber(product?.renewPrice, 0);
        return runner.manager.create(Tblorderserviceitem, {
          orderId: savedOrder.id!,
          productId: product?.productId ?? null,
          productName: product?.deviceId ?? null,
          quantity: 1,
          unitPriceInclTax: unitPrice,
          unitPriceExclTax: unitPrice,
          idOrderStatus: 2,
          priceInclTax: unitPrice,
          priceExclTax: unitPrice,
          uom: product?.uom ?? null,
          sku: product?.licenceType ?? null,
          attribute: product?.licenceNo ?? null,
          attributeValue: product?.licenceRenewalType ?? null,
          attributeDescription: product?.name ?? null,
          attributesXml: product?.expireDate ?? null,
          itemWeight: product?.nextExpireDate ?? null,
          modifiedDate: now,
        });
      });
      await runner.manager.save(Tblorderserviceitem, orderItems);

      const licenceIds = Array.from(
        new Set(
          dto.lstProduct
            .map((p) => p?.licenceId)
            .filter((x): x is number => typeof x === 'number' && x > 0)
        )
      );

      const licences = await runner.manager
        .getRepository(Tbllicencemanager)
        .createQueryBuilder('licence')
        .where('licence.id IN (:...ids)', { ids: licenceIds })
        .andWhere('licence.isDeleted = :isDeleted', { isDeleted: 0 })
        .getMany();

      const vehicles = await runner.manager
        .getRepository(Tblvehicle)
        .createQueryBuilder('vehicle')
        .where('vehicle.deviceId IN (:...deviceIds)', { deviceIds })
        .andWhere('vehicle.isDelete = :isDelete', { isDelete: 0 })
        .getMany();
      const vehicleByDeviceId = new Map(
        vehicles
          .map((v) => [v.deviceId, v] as const)
          .filter(([id]) => typeof id === 'string' && id.length > 0)
      );

      for (const licence of licences) {
        const monthsToAdd = this.renewalTypeToMonths(
          licence.licenceRenewalType
        );
        if (monthsToAdd <= 0) continue;

        const baseDate =
          licence.expiryDate && licence.expiryDate > now
            ? licence.expiryDate
            : now;
        const updatedDate = this.addMonths(baseDate, monthsToAdd);

        licence.expiryDate = updatedDate;
        licence.modifiedDate = now;
        await runner.manager.save(Tbllicencemanager, licence);

        const vehicle = vehicleByDeviceId.get(licence.deviceId || '');
        if (vehicle) {
          vehicle.renewaldate = updatedDate;
          vehicle.modifiedDate = now;
          await runner.manager.save(Tblvehicle, vehicle);
        }
      }

      if (ownTransaction) await runner.commitTransaction();

      return {
        success: true,
        message: 'Order created successfully.',
        data: {
          result: {
            orderId: savedOrder.id,
            purchaseOrderNumber: savedOrder.purchaseOrderNumber,
          },
        },
      };
    } catch (error) {
      if (ownTransaction) await runner.rollbackTransaction();
      this.logger.error('saveOrderServiceRenew=>', error);
      const responseMessage = (error as any)?.response?.message;
      const message = Array.isArray(responseMessage)
        ? responseMessage.join(', ')
        : responseMessage || (error as any)?.message;
      return {
        success: false,
        message: message || 'Order Could not created. Try again later.',
        error:
          (error as any)?.data !== undefined
            ? { data: (error as any).data }
            : error,
      };
    } finally {
      if (ownTransaction) await runner.release();
    }
  }

  async getAllLicences(
    filtersJson?: string,
    paginationJson?: string,
    propertyJson?: string
  ): Promise<{ result: any[]; total: number }> {
    try {
      const queryBuilder = this.licenceRepository
        .createQueryBuilder(this.alias)
        .andWhere(`${this.alias}.isDeleted= :isDeleted`, { isDeleted: 0 })
        .leftJoinAndSelect(`${this.alias}.gpsDevice`, 'gpsDevice')
        .innerJoinAndSelect('gpsDevice.simDetail', 'simDetail')
        .innerJoinAndSelect(`gpsDevice.app`, 'app')
        .leftJoinAndSelect(
          'gpsDevice.vehicle',
          'vehicle',
          'vehicle.isDelete = :isDelete',
          { isDelete: 0 }
        )
        .leftJoinAndSelect('vehicle.user', 'user')
        .innerJoinAndSelect('vehicle.vehicleType', 'vehicleType')
        .leftJoinAndSelect(
          'gpsDevice.agentRetailerDistributor',
          'agentRetailerDistributor'
        )
        .leftJoinAndSelect('agentRetailerDistributor.agent', 'agent')
        .leftJoinAndSelect('agentRetailerDistributor.retailer', 'retailer')
        .leftJoinAndSelect(
          'agentRetailerDistributor.distributor',
          'distributor'
        );

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);

      const propFilter: PropertyFilter = propertyJson
        ? JSON.parse(propertyJson)
        : {};
      if (propFilter && propFilter.name === 'licenceStatus') {
        await this.applyFilterLicenceStatus(queryBuilder, propFilter.value);
      }

      const total = await queryBuilder.getCount();

      const pagination: Pagination = paginationJson
        ? JSON.parse(paginationJson)
        : { page: 1, limit: 50 };
      this.applyPagination(queryBuilder, pagination);
      const result = await queryBuilder.getMany();
      const licences: LicenceInfoDto[] = result.map((entity) => {
        return {
          id: entity.id,
          deviceId: entity.deviceId,
          deviceType: entity?.gpsDevice?.type,
          vehicleName: entity?.gpsDevice?.vehicle?.name,
          vehicleType: entity?.gpsDevice?.vehicle?.vehicleType?.type,
          simSerialNum: entity?.gpsDevice?.simDetail?.serialNum,
          simPhoneNum: entity?.gpsDevice?.simDetail?.phoneNum,
          idUser: entity.gpsDevice?.vehicle?.user?.id,
          email: entity.gpsDevice?.vehicle?.user?.email,
          phone: entity.gpsDevice?.vehicle?.user?.phone,
          expiryDate: entity.expiryDate,
          daysLeft: entity.daysToExpire,
          licenceStatus: entity.licenceStatus,
          licenceRenewalType: entity.licenceRenewalType,
          licenceType: entity.licenceType,
          lastLoginDate: entity.gpsDevice?.vehicle?.user?.lastLogin,
          simStatus: entity.gpsDevice?.simDetail?.status,
          emailAgent: (() => {
            const ard =
              entity.gpsDevice?.agentRetailerDistributor &&
              entity.gpsDevice?.agentRetailerDistributor.length > 0
                ? entity.gpsDevice?.agentRetailerDistributor[
                    entity.gpsDevice.agentRetailerDistributor.length - 1
                  ]
                : undefined;
            return ard?.agent?.email;
          })(),
          emailRetailer: (() => {
            const ard =
              entity.gpsDevice?.agentRetailerDistributor &&
              entity.gpsDevice?.agentRetailerDistributor.length > 0
                ? entity.gpsDevice?.agentRetailerDistributor[
                    entity.gpsDevice.agentRetailerDistributor.length - 1
                  ]
                : undefined;
            return ard?.retailer?.email;
          })(),
          emailDistributor: (() => {
            const ard =
              entity.gpsDevice?.agentRetailerDistributor &&
              entity.gpsDevice?.agentRetailerDistributor.length > 0
                ? entity.gpsDevice?.agentRetailerDistributor[
                    entity.gpsDevice.agentRetailerDistributor.length - 1
                  ]
                : undefined;
            return ard?.distributor?.email;
          })(),
        };
      });
      return { result: licences, total };
    } catch (error) {
      this.logger.error('getAllLicences=>', error);
    }
  }

  async applyFilterLicenceStatus(
    queryBuilder: SelectQueryBuilder<Tbllicencemanager>,
    propValue: string
  ) {
    const today = new Date();
    let whereClause;
    switch (propValue) {
      case 'Expired':
        whereClause = `DATEDIFF(${this.alias}.expiryDate, :today) <= 0`;
        break;
      case 'ExpiringSoon':
        whereClause = `DATEDIFF(${this.alias}.expiryDate, :today) > 0 AND DATEDIFF(${this.alias}.expiryDate, :today) <= 30`;
        break;
      case 'Active':
        whereClause = `DATEDIFF(${this.alias}.expiryDate, :today) > 30`;
        break;
      default:
        throw new Error('Invalid licence status');
    }
    queryBuilder.andWhere(whereClause, {
      today: today.toISOString().split('T')[0],
    });
  }

  async generateLicencesExcelFile(
    filtersJson?: string,
    propertyJson?: string
  ): Promise<string> {
    try {
      const queryBuilder = this.licenceRepository
        .createQueryBuilder(this.alias)
        .andWhere(`${this.alias}.isDeleted= :isDeleted`, { isDeleted: 0 })
        .leftJoinAndSelect(`${this.alias}.gpsDevice`, 'gpsDevice')
        .leftJoinAndSelect(
          'gpsDevice.agentRetailerDistributor',
          'agentRetailerDistributor'
        )
        .leftJoinAndSelect('agentRetailerDistributor.agent', 'agent')
        .leftJoinAndSelect('agentRetailerDistributor.retailer', 'retailer')
        .leftJoinAndSelect(
          'agentRetailerDistributor.distributor',
          'distributor'
        )
        .leftJoinAndSelect('gpsDevice.simDetail', 'simDetail')
        .leftJoinAndSelect(
          'gpsDevice.vehicle',
          'vehicle',
          'vehicle.isDelete = :isDelete',
          { isDelete: 0 }
        )
        .innerJoinAndSelect('vehicle.user', 'user')
        .innerJoinAndSelect('vehicle.vehicleType', 'vehicleType');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      this.applyFilters(queryBuilder, this.alias, filters);

      const propFilter: PropertyFilter = propertyJson
        ? JSON.parse(propertyJson)
        : {};
      if (propFilter && propFilter.name === 'licenceStatus') {
        await this.applyFilterLicenceStatus(queryBuilder, propFilter.value);
      }
      const result = await queryBuilder.getMany();
      const licences: LicenceExcelInfoDto[] = result.map((entity) => {
        return {
          deviceId: entity.deviceId,
          email: entity.gpsDevice?.vehicle?.user?.email,
          phone: entity.gpsDevice?.vehicle?.user?.phone,
          expiryDate: entity.expiryDate,
          daysLeft: entity.daysToExpire,
          licenceStatus: this.computeLicenceStatus(entity.expiryDate),
          licenceRenewalType: entity.licenceRenewalType,
          lastLoginDate: entity.gpsDevice?.vehicle?.user?.lastLogin,
          simStatus: entity.gpsDevice?.simDetail?.status,
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(licences, {
        header: [
          'deviceId',
          'email',
          'phone',
          'expiryDate',
          'daysLeft',
          'licenceStatus',
          'licenceRenewalType',
          'lastLoginDate',
          'simStatus',
        ],
      });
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
      this.logger.error('generateLicencesExcelFile=>', error);
      throw new Error('Failed to generate Excel file');
    }
  }
}
