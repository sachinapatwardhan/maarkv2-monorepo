import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '@bugz-mono/shared-environments';
import { AuthApiService } from '@bugz-mono/shared-services';
import { AccountsService } from '../../services/account.service';
import { SnackbarService } from '../../services/snackbar.service';
import { LoginRequestDto, LoginResponseDto, SingleResponseDto } from '@bugz-mono/shared-dtos';


@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private formBuilder: FormBuilder,
    private httpClient: HttpClient,
    private authService : AuthApiService,
    private readonly snackbarService: SnackbarService,
    private accountsService: AccountsService
  ) {
    
  }

  


}
