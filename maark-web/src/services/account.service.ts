import { Injectable } from '@angular/core';
import { LoginRequestDto, LoginResponseDto, QueryRequestDto,  SingleResponseDto } from '@bugz-mono/shared-dtos';
import { AuthApiService, RolesApiService } from '@bugz-mono/shared-services';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';
import { SnackbarService } from './snackbar.service';
@Injectable({
  providedIn: 'root'
})
export class AccountsService {
    accessToken?: string|null=null;
    refreshToken?: string|null = null;

    logInStream: BehaviorSubject<boolean> = new BehaviorSubject(false);
    username?='';
    userStream: BehaviorSubject<string> = new BehaviorSubject('');
    permissionsStream: BehaviorSubject<string[]> = new BehaviorSubject(['']);
    
    toggleSideNav=true;
    private readonly themeLinkId = 'app-theme';
    toggleSideNavStream = new BehaviorSubject<boolean>(this.toggleSideNav);

    currentTheme?='';
    currentThemeStream: BehaviorSubject<string> = new BehaviorSubject('');
    
    constructor( 
        private readonly snackbarService: SnackbarService,
        private authService : AuthApiService,
        private roleService : RolesApiService ) {
            if(this.currentTheme) {
                this.setTheme(this.currentTheme);
            }
                
    }

    init(){

        this.currentThemeStream?.subscribe(themeName=>{
            let linkElement = document.getElementById(this.themeLinkId) as HTMLLinkElement;
            if (!linkElement) {
                // Create a new <link> tag if it doesn't exist
                linkElement = document.createElement('link');
                linkElement.id = this.themeLinkId;
                linkElement.rel = 'stylesheet';
                document.head.appendChild(linkElement);
            }
            linkElement.href = `${themeName}.css`;
        });
        const currTheme = window.localStorage.getItem('appTheme');
        if(currTheme){
            this.currentTheme=currTheme;
            this.currentThemeStream?.next(this.currentTheme);
        }
        else{
            this.currentTheme='indigo-pink';
            this.currentThemeStream?.next(this.currentTheme);
        }

        this.accessToken = window.localStorage.getItem('accessToken');
        this.refreshToken = window.localStorage.getItem('refreshToken');
        if (this.accessToken) {
            this.logInStream.next(true);
        }
        const name =window.localStorage.getItem('userName');
        if(name){
            this.userStream.next(name);
        }

        const permissions = window.localStorage.getItem('permissions');
        if (permissions) {
            this.permissionsStream.next(JSON.parse(permissions));
        }
        return of(null);
    }

    setTheme(themeName?: string): void {
        if(themeName){
            window.localStorage.setItem('appTheme', themeName);
            this.currentThemeStream?.next(themeName);
        }
    }
    getTheme() {
      return this.currentTheme;
    }

    setToggleSideNav() {
        console.log('toggle value:', this.toggleSideNav);
        this.toggleSideNav = !this.toggleSideNav;
        console.log('changed toggled value:', this.toggleSideNav);
        this.toggleSideNavStream.next(this.toggleSideNav);
    }

    hasPermission(permission: string): boolean {
        const currentPermissions = this.permissionsStream.getValue(); // Get the current value of the BehaviorSubject
        return currentPermissions.includes(permission);
    }

    login(dto:LoginRequestDto): Observable<SingleResponseDto<LoginResponseDto>>{
        return this.authService.login(dto).pipe(
            tap((res) => {
                if (res.success) {
                    if(res.data){
                        this.RefreshMemory();
                        this.resetOnLogin(res.data);
                    }
                }
                return res;
            })
        );
    }

    refreshTokens(): Observable<any>{
        const refreshToken = localStorage.getItem('refreshToken')?? '';
        return this.authService.refreshTokens(refreshToken).pipe(
            tap((res) => {
                if(res){
                    window.localStorage.setItem('authToken', res?.accessToken);
                    this.accessToken= res?.accessToken;
                    this.refreshToken= res?.refreshToken;
                }
            })
        );
    }
    
    resetOnLogin(data:any){
        console.log('login response:',data);
        if(!data) return;
        const id = data?.result?.id;
        if(id){
            window.localStorage.setItem('userId',id );
        }
        const username = data?.result?.username;
        if(username){
            window.localStorage.setItem('userName', username);    
            this.userStream.next(username);
            this.logInStream.next(true);
        }
        const profileName = data?.result?.profileName;
        if(profileName){
            window.localStorage.setItem('profileName', profileName);
        }
        const authToken = data?.result?.authToken;
        if(authToken){
            window.localStorage.setItem('authToken', authToken);
            this.accessToken= authToken;
            this.refreshToken= data.result?.refreshToken;
        }
        const roles = data?.result?.roleNames;
        if(roles && roles.length>0){
            window.localStorage.setItem('roles', roles[0]);
            // this.setPermissions();
        }
    }

    async setPermissions(){
        try {
            const queryOptions : QueryRequestDto={};
            console.log('assigned role:',window.localStorage.getItem('roles'));
            queryOptions.filtersJson =`[{"field":"role.RoleName","operator":"eq","value":"${window.localStorage.getItem('roles')}","combine":"and"}]`;      
            queryOptions.joinsJson=`[{"relation":"permissions","alias":"permission","type":"left"}]`;
            // console.log('jsonQuery:', queryOptions);
            await this.roleService.getRoles(queryOptions).subscribe({
                next: (res) => {
                  if (!res.success) {
                    return this.snackbarService.showMessage("error",res.message,);
                  }
                  // console.log('permissions resonse:', res);
                  if(res.data?.result){
                    // const strPermissions=res.data?.result[0].permissionCodes.join(',')
                    // window.localStorage.setItem('permissions',JSON.stringify( res.data?.result[0].permissionCodes));
                    // this.permissionsStream.next(res.data?.result[0].permissionCodes);
                  }
                },
                error: (err) => {
                    console.log('ERR getting role permisions',err);
                    this.snackbarService.showMessage("error",'Unable to get permissions. Maybe connectivity issues.',);
                }
              });
        } catch (error) {
            this.snackbarService.showMessage('error',error as string);
        }
    }

    RefreshMemory(){
        try {
            localStorage.removeItem('userName');
            localStorage.removeItem('userId');
            localStorage.removeItem('profileName');
            localStorage.removeItem('authToken');
            localStorage.removeItem('roles');
            localStorage.removeItem('permissions');
            localStorage.clear();
            this.userStream.next('');
            this.logInStream.next(false);
            this.permissionsStream.next([]);
            localStorage.clear();
            this.accessToken = null;
            this.refreshToken = null;    
        return true;
        } catch (error) {
            console.log('refresh memory error:',error);
            return false;
        }
        
        
   }

   isAuthenticated(): boolean {
    const token = localStorage.getItem('authToken');
    if (token) {
        return true;
    }
    return false;
   }

  private isTokenValid(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationDate = new Date(payload.exp * 1000);
      return expirationDate > new Date(); // Check if token is expired
    } catch (error) {
      return false; // Invalid token format
    }
  }

  getAccessToken(): string | null {
    return localStorage.getItem('authToken');
  }


    
  
}