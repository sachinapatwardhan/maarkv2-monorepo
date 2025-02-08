import { Directive,}  from '@angular/core';
import { ACTION_MODE } from '../common.enum';
import { ActivatedRoute, } from '@angular/router';
import { AccountsService } from '../../services/account.service';

@Directive()
export abstract class BaseSearchComponent {
  backColor?:string|null='';
  foreColor?:string|null='';
  
  constructor(protected accountService: AccountsService) {
    this.backColor= this.accountService.getBackColor();
    this.foreColor= this.accountService.getForeColor();
  }

}
