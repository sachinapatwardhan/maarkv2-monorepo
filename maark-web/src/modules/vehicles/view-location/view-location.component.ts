import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { GpsDataApiService, VehiclesApiService, } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, DISPLAY_MODE, USER_ROLE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { QueryRequestDto, VehicleInfoDto, } from '@bugz-mono/shared-dtos';
import { BreakpointObserver } from '@angular/cdk/layout';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { CommonService } from '../../../services/common.service';
import { MatSidenav } from '@angular/material/sidenav';
import { SharedDialogService } from '@bugz-mono/shared-web-dialogs';
import { SearchVehicleModel } from '../../../models/search/search-vehicle.model';
import { Tblvehicle } from '@bugz-mono/shared-database';
import { Location } from '@angular/common'

@Component({
  selector: 'app-view-location',
  templateUrl: './view-location.component.html',
  styleUrl: './view-location.component.scss'
})
export class ViewLocationComponent extends BaseEntityListComponent<any[]> implements OnInit  {
  
  @ViewChild('mapContainer', { static: false }) mapContainer!: any;
  map!: google.maps.Map;
  polyline!: google.maps.Polyline;
  deviceId:string='';

  constructor(
    breakpointObserver: BreakpointObserver,
    private location: Location,
    private readonly commonService: CommonService,
    private readonly gpsDataService: GpsDataApiService,
    private router: Router,
    private route: ActivatedRoute,
    accountService: AccountsService,
    private snackbarService : SnackbarService,
    private dialogService: SharedDialogService
  ){
    super(breakpointObserver,accountService);
  }
  override ngOnInit(): void {
    super.ngOnInit();
    this.route.queryParams.subscribe(params => {
      this.deviceId = params['deviceId'];
    });
    this.showContent= this.hasPermission('VEHICLES.VIEW-LOCATION');
    this.loadData();
    
  }
  protected override onBreakpointChange(): void {
    
  }
  

  async loadData() {
    if(this.showContent===false) return;
    
    this.isLoading = true;
    this.gpsDataService.getDeviceLocation(this.deviceId).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error',"Failure",res.message);
        }
        console.log('location: ', res);
        return res;
      },
      error: (err) => {
        this.snackbarService.showMessage('error',"Failure",err.message);
      },
      complete: () => {
       this.isLoading=false;
      }
    });
  }
 

  //#region MAP FOR CURRENT LOCATIONS DISPLAY
    ngAfterViewInit(): void {
      this.loadMap();
    }
    waypoints? :{lat:any, lng:any}[]=[];
    loadMap(): void {
      if (!this.mapContainer?.nativeElement) {
        return;
      }
      if(!this.waypoints) return;
      
      this.map = new google.maps.Map(this.mapContainer.nativeElement, {
        center: this.commonService.getCenter(this.waypoints),
        zoom: 15,
      });
      this.drawRoute();
      this.fitBoundsToMarkers();
    }
    drawRoute(): void {
      if(!this.waypoints) return;
      if (this.waypoints.length < 2) return;
      const cnt=this.waypoints.length-1;

      this.polyline = new google.maps.Polyline({
        path: this.waypoints,
        geodesic: true,
        strokeColor: 'blue', // Route color
        strokeOpacity: 1.0,
        strokeWeight: 4,
      });
      this.polyline.setMap(this.map);
      
      new google.maps.Marker({
        position: { lat: this.waypoints[0].lat, lng: this.waypoints[0].lng },
        map: this.map,
        title: 'Start Point',
        icon: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png',
      });
      new google.maps.Marker({
        position: { lat: this.waypoints[cnt].lat, lng: this.waypoints[cnt].lng },
        map: this.map,
        title: 'End Point',
        icon: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
      });
    }
    fitBoundsToMarkers(): void {
      if(!this.waypoints) return;
      if (this.waypoints.length === 0) return;
      const bounds = new google.maps.LatLngBounds();
      this.waypoints.forEach(location => {
        bounds.extend(new google.maps.LatLng(location.lat, location.lng));
      });
      this.map.fitBounds(bounds);
    }
  //#endregion

  

  
 
}
