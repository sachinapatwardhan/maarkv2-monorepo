import { Directive,}  from '@angular/core';
import { ACTION_MODE } from '../common.enum';
import { ActivatedRoute, } from '@angular/router';

@Directive()
export abstract class BaseEntityComponent {
  ACTION_MODE= ACTION_MODE;
  mode: ACTION_MODE =ACTION_MODE.NONE;
  id!:number;

  constructor(activatedRoute: ActivatedRoute,) {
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
    console.log('Mode:',this.mode);  
  }

}
