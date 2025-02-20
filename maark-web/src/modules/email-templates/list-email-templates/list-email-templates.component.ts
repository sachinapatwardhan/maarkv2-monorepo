import { Component,  OnInit,  ViewChild, ViewContainerRef, } from '@angular/core';
import { EmailTemplatesApiService,  } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, DISPLAY_MODE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { QueryRequestDto,  } from '@bugz-mono/shared-dtos';
import { BreakpointObserver } from '@angular/cdk/layout';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { CommonService } from '../../../services/common.service';
import { SearchEmailTemplateModel } from '../../../models/search/search-email-template.model';
import { Overlay, OverlayPositionBuilder, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { RowTooltipComponent } from '../../../shared/row-tooltip-component/row-tooltip.component';


@Component({
  selector: 'app-list-email-templates',
  templateUrl: './list-email-templates.component.html',
  styleUrl: './list-email-templates.component.scss'
})
export class ListEmailTemplatesComponent extends BaseEntityListComponent<any> implements OnInit  {
  ACTION_MODE=ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;

  private overlayRef: OverlayRef | null = null;
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchEmailTemplateModel= new SearchEmailTemplateModel();
  filterDescription:string[]=[];
  queryOptions : QueryRequestDto={};
  viewRolesFlag=false;
  
  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonServie: CommonService,
    private readonly emailTemplateService: EmailTemplatesApiService,
    private router: Router,
    private route: ActivatedRoute,
    accountService: AccountsService,
    private snackbarService : SnackbarService,
    private overlay: Overlay,
    private overlayPositionBuilder: OverlayPositionBuilder,
    private viewContainerRef: ViewContainerRef
  ){
    super(breakpointObserver,accountService);
  }
  override ngOnInit(): void {
    
    super.ngOnInit();

    this.showContent= this.hasPermission('EMAIL-TEMPLATE.LISTING');
    this.addFlag= this.hasPermission('EMAIL-TEMPLATE.CREATE');
    this.editFlag= this.hasPermission('EMAIL-TEMPLATE.UPDATE');
    this.deleteFlag= this.hasPermission('EMAIL-TEMPLATE.DELETE');

    this.displayedColumns=['id','emailFrom','type','emailSubject','action'];
    this.loadData();
    

  }
  protected override onBreakpointChange(): void {
    if (this.isSmallScreen) {
      this.setDisplayMode(DISPLAY_MODE.CARD_VIEW);
    } 
    else
    {
      this.setDisplayMode(DISPLAY_MODE.LIST_VIEW);
      this.loadData();
    }
  }
  
  async generateDescription(){
    this.filterDescription=[];
    return; 
  }
  removeFilter(chip: string): void {
    const index = this.filterDescription.indexOf(chip);
    if (index >= 0) {
      const col = this.filterDescription[index].split(' ')[0];
      switch(col){
        case "type:": this.filter.type=""; break;
        default: return;
      }
      this.paginator.firstPage();
      this.setPagination(1,this.pageSize);
      this.loadData();
    }
  }
  async onFilterChangeTriggered(updateFilter:SearchEmailTemplateModel){
    if(updateFilter.close){
      this.panel?.toggle();
    }
    this.filter= updateFilter;
    await this.generateDescription();
    this.paginator.firstPage();
    this.setPagination(1,this.pageSize);
    this.loadData();
  }
  onRowClick(row:any): void {
    console.log('selected row:',row);
    this.router.navigate([`pages/users/edit`, row.id]);
  }

  async generateQueryOptions(){
    
    if(!this.filter){
      return;
    }
    let searchTypeJson='';
    if(this.filter.type && this.filter.type.length>0){
      searchTypeJson =`{"field":"type","operator":"like","value":"${this.filter.type}","combine":"${this.commonServie.combineAndOr(this.filter.andType)}"}`;
    }
    let searchEmailFromJson='';
    if(this.filter.emailFrom && this.filter.emailFrom.length>0){
      searchEmailFromJson=`{"field":"emailFrom","operator":"like","value":"${this.filter.emailFrom}","combine":"${this.commonServie.combineAndOr(this.filter.andEmailFrom)}"}`;
    }
    let searchEmailSubjectJson='';
    if(this.filter.emailSubject && this.filter.emailSubject.length>0){
      searchEmailSubjectJson=`{"field":"emailSubject","operator":"like","value":"${this.filter.emailSubject}","combine":"${this.commonServie.combineAndOr(this.filter.andEmailSubject)}"}`;
    }
    
    this.queryOptions.filtersJson =`[${this.commonServie.concatJsonStrings(searchTypeJson,searchEmailFromJson, searchEmailSubjectJson)}]`;
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    
   
  }
  
  async loadData() {
    if(this.showContent===false) return;
    await this.generateQueryOptions();
    // console.log('JSON:',this.queryOptions)
    this.emailTemplateService.getAll(this.queryOptions).subscribe({
      next: (res) => {
        console.log('users response:',res);
        if (!res.success) {
          return this.snackbarService.showMessage("error", res.message,);
        }
        this.reapplyDataSource(res);
      },
      error: (err) => {
        this.snackbarService.showMessage("error", err as string);
      },
    });
  }

  reapplyDataSource(res: any): void {
    // console.log(res.data?.result??[]);
    this.entities = res.data?.result?? [];
    this.dataSourceFilteredLength = res.data?.resultCount;
    this.snackbarService.showMessage("success",`found ${this.dataSourceFilteredLength} Users`);
  }

  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex+1,event.pageSize)
    this.loadData();
  }
  
  onActionClick(mode:ACTION_MODE, id?:number){
    switch(mode){
      case ACTION_MODE.ADD: this.router.navigate([`../${mode}`], { relativeTo: this.route }); break;
      case ACTION_MODE.EDIT:
        this.router.navigate(['pages/users/edit-user'], { queryParams: { id : id } });
        //  this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); 
        break;
      case ACTION_MODE.VIEW: this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); break;
      case ACTION_MODE.DELETE: break;
    }
  }
  showTooltip(event: MouseEvent, htmlContent: string): void {
    // Create position strategy to position overlay near the mouse pointer
    const positionStrategy = this.overlayPositionBuilder
      .flexibleConnectedTo({ x: event.clientX, y: event.clientY })
      .withPositions([
        {
          originX: 'end',
          originY: 'top',
          overlayX: 'start',
          overlayY: 'top',
          offsetX: 10,
          offsetY: 0,
        }
      ]);

    // Create the overlay
    this.overlayRef = this.overlay.create({ positionStrategy, hasBackdrop: false });

    // Attach the tooltip component portal to the overlay
    const tooltipPortal = new ComponentPortal(RowTooltipComponent, this.viewContainerRef);
    const tooltipComponentRef = this.overlayRef.attach(tooltipPortal);
    tooltipComponentRef.instance.htmlContent = htmlContent;
  }

  hideTooltip(): void {
    if (this.overlayRef) {
      this.overlayRef.dispose();
      this.overlayRef = null;
    }
  }
 
}
