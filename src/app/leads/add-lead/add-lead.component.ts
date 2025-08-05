import { Component, EventEmitter, Injector, Output } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { AppComponentBase } from '@shared/app-component-base';
import { CommonService } from '@shared/commonservice/common-logic.service';
import { Lead, LeadServiceServiceProxy } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-add-lead',
  templateUrl: './add-lead.component.html',
  styleUrls: ['./add-lead.component.css']
})
export class AddLeadComponent extends AppComponentBase {
  displayAddLeadModal: boolean = true;
  lead: Lead = new Lead();
  countryCodes = [];
  customerNumber: number;
  isLoading = false;
  selectedCountryCode: any;
  isCustomerNameValid: boolean = true;

  @Output() leadSaved: EventEmitter<any> = new EventEmitter();  // EventEmitter to notify parent component

  constructor(public injector: Injector, public bsModalRef: BsModalRef,
    public commonService: CommonService,
    private readonly leadService: LeadServiceServiceProxy) { super(injector) }

  ngOnInit() {
    this.getCountries();
  }
  cancel() {
    this.bsModalRef.hide();
  }

  getCountries() {
    this.countryCodes = this.commonService.countries;
    let selectedCountry = this.commonService.countries.find(x => x.countryName == this.appSession.user.country);
    if (selectedCountry?.phoneCode) {
      this.selectedCountryCode = selectedCountry.phoneCode;
    }
  }

  validatefullname(name: string): boolean {
    if (name?.toLowerCase().includes('admin'))
      return false;
    else
      return true;
  }

  saveLead() {
    this.checkCustomerName(); 
    const name = this.lead.customerName;
    if (!this.validatefullname(name)) {
      this.notify.error("Full name cannot contain the word 'admin'.");
      return;
    }
    if (this.isValidLead(this.lead)) {
      this.isLoading = true;
      this.lead.customerPhoneNumber = `${this.selectedCountryCode}${this.customerNumber}`;
      this.lead.source = 0;
      this.lead.leadStatus = 0;
      this.leadService.insertLead(this.lead).subscribe(
        (res) => {
          this.notify.success("Lead saved successfully");
          this.leadSaved.emit(res);
          this.bsModalRef.hide();
          this.isLoading = false;
        },
        (error) => {
          this.notify.error("Lead not saved");
          this.isLoading = false;
        }
      );
    }
  }

  isValidLead(lead: any): boolean {
    return lead.customerName && this.customerNumber && lead.customerEmail;
  }
  close(): void {
    this.bsModalRef.hide();
  }

  validateNumberInput(event: KeyboardEvent) {
    const char = event.key;
    if (!/^\d$/.test(char)) {
      event.preventDefault();
    }
  }

  checkCustomerName(): void {
    let name = this.lead.customerName ?? '';
    name = name.replace(/\s+/g, ' ').trim();
    name = name.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
    this.lead.customerName = name;
    this.isCustomerNameValid = /^[A-Z][a-zA-Z\s'.-]*$/.test(name);
  }


  allowOnlyAlphabets(event: KeyboardEvent) {
    const char = String.fromCharCode(event.keyCode);
    if (!/^[a-zA-Z\s'-]$/.test(char)) {
      event.preventDefault();
    }
  }



} 
