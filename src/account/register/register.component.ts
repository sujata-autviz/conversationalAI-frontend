import { Component, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AppComponentBase } from '@shared/app-component-base';
import {
  AccountServiceProxy,
  CountryServiceServiceProxy,
  RegisterInput
} from '@shared/service-proxies/service-proxies';
import { accountModuleAnimation } from '@shared/animations/routerTransition';
import { AppAuthService } from '@shared/auth/app-auth.service';
import { CommonService } from '@shared/commonservice/common-logic.service';
import Swal from 'sweetalert2';

@Component({
  templateUrl: './register.component.html',
  animations: [accountModuleAnimation()],
  styleUrls: ['./register.component.css']
})
export class RegisterComponent extends AppComponentBase {
  model: RegisterInput = new RegisterInput();
  saving = false;
  countries = [];
  passwordVisible: boolean = false;
  constructor(
    injector: Injector,
    private readonly _accountService: AccountServiceProxy,
    private readonly _router: Router,
    private readonly authService: AppAuthService,
    public commonService: CommonService,
    private readonly countryService: CountryServiceServiceProxy
  ) {
    super(injector);
  }
  ngOnInit() {
    this.model.country = null;
    this.model.industry = null;
    this.loadCountries();
  }

  loadCountries(): void {
    this.countryService.getAllCountries().subscribe(res => {
      this.countries = res;
      this.countries.sort((a, b) => a.countryName.localeCompare(b.countryName));
    })
  }

  validateCompanyName(company: string): boolean {
    if (!company) return false;
    const lowerCompany = company.trim().toLowerCase();
    // Reject if the name is exactly 'company' or 'admin' (case-insensitive, ignoring whitespace)
    if (lowerCompany === 'company' || lowerCompany === 'admin') {
      return false;
    }
    // Optionally, reject if the name is only 'company' or 'admin' with extra spaces
    // Allow names like 'Best Company', 'Admin Solutions', etc.
    return true;
  }

  validatefullname(name: string): boolean {
    if (name?.toLowerCase().includes('admin'))
      return false;
    else
      return true;
  }

  validateEmailDomain(email: string): boolean {
    if (!email || !email.includes('@')) {
      return false;
    }

    const domain = email.split('@')[1]?.toLowerCase();
    if (!domain) {
      return false;
    }

    // Basic domain validation
    const domainParts = domain.split('.');
    if (domainParts.length < 2) {
      return false;
    }

    // Check the main domain part (before the TLD)
    const mainDomain = domainParts[domainParts.length - 2];

    // Domain should not start with numbers
    if (/^\d/.test(mainDomain)) {
      return false;
    }

    // Domain should not end with numbers (suspicious pattern)
    if (/\d+$/.test(mainDomain)) {
      return false;
    }

    // Domain should not be mostly numbers
    const numberCount = (mainDomain.match(/\d/g) || []).length;
    if (numberCount > mainDomain.length * 0.5) { // More than 50% numbers
      return false;
    }

    // Domain should not have long sequences of numbers (more than 3 consecutive)
    if (/\d{4,}/.test(mainDomain)) {
      return false;
    }

    // Check TLD (should be at least 2 characters and only letters)
    const tld = domainParts[domainParts.length - 1];
    if (tld.length < 2 || !/^[a-z]+$/.test(tld)) {
      return false;
    }

    return true;
  }
  save(): void {
    const email = this.model.emailAddress;
    const password = this.model.password;
    const usernamePart = email?.split('@')[0];
    const companyname = this.model.fullAgencyName;
    const name = this.model.name;

    // Validate email domain
    if (!this.validateEmailDomain(email)) {
      this.notify.error("Please enter a valid email address with a proper domain.");
      return;
    }

    if (!this.validatefullname(name)) {
      this.notify.error("Full name cannot contain the word 'admin'.");
      return;
    }

    if (!this.validateCompanyName(companyname)) {
      this.notify.error("Company name cannot contain 'company' or 'admin'. Please use a valid agency name.");
      return;
    }

    if (usernamePart && usernamePart.length > 2 && password?.toLowerCase().includes(usernamePart.toLowerCase())) {
      this.notify.error("Password should not contain the part of the email before '@'.");
      return;
    }

    this.saving = true;
    this.model.userName = this.model.emailAddress;
    this.model.agencyName = this.model.fullAgencyName.replace(/\s+/g, '');

   this._accountService
    .register(this.model)
    .pipe(finalize(() => {
      this.saving = false;
    }))
    .subscribe(
      () => {
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: this.l('Your account has been registered successfully'),
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          this._router.navigate(['/account/login']); // Redirect to login after success
        });
      },
      (error) => {
        this.saving = false;
        this.notify.error('Registration failed. Please try again.');
      }
    );
}

  togglePasswordVisibility(field: string): void {
    if (field === 'password') {
      this.passwordVisible = !this.passwordVisible;
    }
  }
}
