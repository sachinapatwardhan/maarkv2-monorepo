import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators,} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LoginRequestDto, LoginResponseDto, SingleResponseDto, } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments';
import { AuthApiService } from '@bugz-mono/shared-services';
import { BaseEntityComponent } from '../../shared/base-components/base-entity.component';
import { AccountsService } from '../../services/account.service';
import { SnackbarService } from '../../services/snackbar.service';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent extends BaseEntityComponent implements OnInit {
  returnUrl=''; 
  apiURL= environment.appName;
  isLoggedIn = false;
  frmLogin!: FormGroup;
  hide = true;
  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private formBuilder: FormBuilder,
    private httpClient: HttpClient,
    private authService : AuthApiService,
    private readonly snackbarService: SnackbarService,
    private accountsService: AccountsService
  ) {
    
    super(activatedRoute)
  }

  ngOnInit(): void {
    this.initLoginForm();
    this.returnUrl = this.activatedRoute.snapshot.queryParams['returnUrl'] || '/';
  }

  initLoginForm(): void {
    // another user: tthtrd@yahoo.com pwd: tth0123353821
    this.frmLogin = this.formBuilder.group({
      username: ['tthtrd@yahoo.com', [Validators.required]],
      password: ['tth0123353821', [Validators.required]],
      // username: ['sachin.a.patwardhan@gmail.com', [Validators.required]],
      // password: ['L2w3Rz', [Validators.required]],
      shouldRemember: [true, [Validators.required]],
      reset: false,
    });
  }

  showPassword(): void {
    this.hide = !this.hide;
  }
  submitForm(): void {
    try {
      const dto: LoginRequestDto ={ username: this.frmLogin.value.username, password: this.frmLogin.value.password};
      this.accountsService.login(dto).subscribe({
        next: (res : SingleResponseDto<LoginResponseDto>) => {
          // console.log('login response:',res);
          if (!res.success) {
            return this.snackbarService.showMessage('warning',res.message,);
          }
          console.log('return url:', this.returnUrl);
          if(this.returnUrl.length>1){
            return this.router.navigate([this.returnUrl]);
          }
          return this.router.navigate(['pages/home']);
        },
        error: (err) => {
          this.snackbarService.showMessage("info",'Unable to get users.',err.message );
        }
      });  
    } catch (error) {
      this.snackbarService.showMessage("error",error as string, );
    }
  }

  async goToHome() {
    return this.router.navigate(['pages/home']);
  }


}
