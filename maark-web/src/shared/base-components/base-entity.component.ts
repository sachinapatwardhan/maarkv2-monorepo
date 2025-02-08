import { Directive,}  from '@angular/core';
import { ACTION_MODE } from '../common.enum';
import { ActivatedRoute, } from '@angular/router';
import { AccountsService } from '../../services/account.service';

@Directive()
export abstract class BaseEntityComponent {
  backColor?:string|null='';
  foreColor?:string|null='';
  
  ACTION_MODE= ACTION_MODE;
  mode: ACTION_MODE =ACTION_MODE.NONE;
  id!:number;

  constructor(
    activatedRoute: ActivatedRoute,
    protected accountService: AccountsService
  ) {
    const currentUrl =  activatedRoute.snapshot.routeConfig?.path?.split('/')[0];
    switch(currentUrl){
      case 'add': this.mode= ACTION_MODE.ADD; break;
      case 'edit': this.mode= ACTION_MODE.EDIT; break;
      case 'view': this.mode= ACTION_MODE.VIEW; break;
    }
    activatedRoute.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) { this.id = +id; }
    });
    this.backColor= this.accountService.getBackColor();
    this.foreColor= this.accountService.getForeColor();
  }

  resetAppColors(){
    this.backColor= this.accountService.getBackColor();
    this.foreColor= this.accountService.getForeColor();
  }

}
