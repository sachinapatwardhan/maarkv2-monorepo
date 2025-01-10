
import { Tblpermission,} from '@bugz-mono/shared-database';
import { GetByIdDto, SingleResponseDto, } from '@bugz-mono/shared-dtos';
import { Injectable, Logger } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, Repository } from 'typeorm';


@Injectable()
export class PermissionsService extends GenericQueryService<Tblpermission>{
  private readonly logger = new Logger(PermissionsService.name);
  permissionRepository: Repository<Tblpermission>;

  constructor(private readonly dataSource: DataSource)  {
    super(dataSource.getRepository(Tblpermission));
    this.permissionRepository= dataSource.getRepository(Tblpermission);
    
  }
  async getData(){
    return await { message: 'Hello Permissions API' };
  }

  async getOne(dto: GetByIdDto): Promise<SingleResponseDto<Tblpermission>> {
    try {
      const entity = await  this.permissionRepository.findOne({ where:{ id: dto.id }});
      if (!entity) {
        return {
          success: false,
          message: 'Permission not found.',
        };
      }
      return {
        success: true,
        message: 'Permission found.',
        data: {
          result: entity,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Permission. ${error}`,
      };  
    }
  }
  
  
}
 