import { Directive,  EventEmitter,  Inject,  OnInit, Output, Renderer2 } from '@angular/core';
import { DISPLAY_MODE } from '../common.enum';
import { BreakpointObserver, Breakpoints, BreakpointState } from '@angular/cdk/layout';
import { Subject, takeUntil } from 'rxjs';
import { FilterCriteria,  } from '@bugz-mono/shared-dtos';
import { AccountsService } from '../../services/account.service';
import { DOCUMENT } from '@angular/common';

@Directive()
export abstract class BaseEntityListComponent<T> implements OnInit {
    @Output() displayModeChanged = new EventEmitter<DISPLAY_MODE>(); 
    backColor?:string|null='';
    foreColor?:string|null='';

    protected breakpointObserver: BreakpointObserver; 
    private destroy$ = new Subject<void>();
    isSmallScreen = false;
    isWideScreen = false;
    isLoading= false; 
    filterParams!: FilterCriteria[];

    entities!: any[];
    displayedColumns: string[]=[];
    columns: { key: string; label: string }[] = [];
    totalItems = 0;
    pageSize = 20;
    pageSizeOptions:number[]= [10, 20, 30, 50, 100]
    pageNo = 1;
    sortField = 'id';
    sortOrder = 'asc';
    
    addFlag = false; editFlag = false; deleteFlag = false; viewFlag=false; showContent= false;

    displayMode: DISPLAY_MODE= DISPLAY_MODE.LIST_VIEW;
    SHOW_LIST_MODE= false;
    SHOW_CARD_MODE= false;
    SHOW_BROWSER_MODE=false;

    
    currentBreakpoint: string = Breakpoints.Web;
  
   
    dataSourceFilteredLength:number |undefined = 0;

    
    constructor(
      breakpointObserver: BreakpointObserver,
      protected accountService: AccountsService,
      

   ) {
      this.breakpointObserver = breakpointObserver;
      this.observeBreakpoints();
      this.backColor= this.accountService.getBackColor();
      this.foreColor= this.accountService.getForeColor();
    }

    private observeBreakpoints(): void {
      this.breakpointObserver
        .observe(['(max-width: 620px)', '(min-width: 900px)'])
        .pipe(takeUntil(this.destroy$))
        .subscribe((state: BreakpointState) => {
          this.isSmallScreen = state.breakpoints['(max-width: 620px)'];
          this.isWideScreen = state.breakpoints['(min-width: 700px)'];
          this.onBreakpointChange(); // Hook for derived components
        });
    }
    protected onBreakpointChange(): void {
      console.log('breakpoint change...');
    }

    ngOnInit(): void {
    }
   
    ngOnDestroy(): void {
      this.destroy$.next();
      this.destroy$.complete();
    }

    hasPermission(code:string):boolean{
      return this.accountService.hasPermission(code);
    }

    setPagination(no:number,size:number){
      this.pageNo=no;
      this.pageSize=size;
    }

    setDisplayMode(type: DISPLAY_MODE){
      this.displayMode= type;
      switch(type){
        case DISPLAY_MODE.LIST_VIEW: 
          this.SHOW_LIST_MODE=true;
          this.SHOW_CARD_MODE=false;
          this.SHOW_BROWSER_MODE=false;
          break;
        case DISPLAY_MODE.CARD_VIEW: 
        this.SHOW_LIST_MODE=false;
        this.SHOW_CARD_MODE=true;
        this.SHOW_BROWSER_MODE=false;
          break;
          case DISPLAY_MODE.BROWSER_VIEW: 
          this.SHOW_LIST_MODE=false;
          this.SHOW_CARD_MODE=false;
          this.SHOW_BROWSER_MODE=true;
          break;  
      }
      this.displayModeChanged.emit(this.displayMode);
    }

    getFilterJsonString(): string {
      const filterStrings = this.filterParams.map(criteria => {
        if(criteria.value && criteria.value.length>0){
          return `{"field":"${criteria.field}","operator":"${criteria.operator}","value":"${criteria.value}","combine":"${criteria.combine}"}`;
        }
        return null;  
      });
      return filterStrings
        .filter(value => value !== null && value !== undefined && value.trim() !== "") // Remove null, undefined, and empty strings
        .join(",");
    }

    


}
