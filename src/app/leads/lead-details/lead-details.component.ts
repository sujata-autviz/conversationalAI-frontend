import { Component, Injector, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { AppConsts } from '@shared/AppConsts';
import { LeadStatusEnumState } from '@shared/AppEnums';
import { CommonService } from '@shared/commonservice/common-logic.service';
import { CallDetailsDto, CallServiceServiceProxy, LeadDto, LeadServiceServiceProxy, MeetingScheduleDto, NotesDto, NotesServiceProxy, SendCallDTO } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-lead-details',
  templateUrl: './lead-details.component.html',
  styleUrls: ['./lead-details.component.css']
})
export class LeadDetailsComponent extends AppComponentBase implements OnInit {

  leadId: any
  phone: any
  leadDetails: LeadDto = new LeadDto();
  calldetails: CallDetailsDto = new CallDetailsDto();
  meetingDetails: MeetingScheduleDto = new MeetingScheduleDto();
  noteDetail: NotesDto = new NotesDto();
  noteDetails = [];
  editMode = false;
  isLoading = false;
  isCustomerNameValid: boolean;
  leadStatusEnumState = LeadStatusEnumState;
  constructor(
    private readonly _leadsService: LeadServiceServiceProxy,
    private readonly route: ActivatedRoute,
    private readonly injector: Injector,
    private readonly _notesSerive: NotesServiceProxy,
    private readonly router: Router,
    private readonly callService: CallServiceServiceProxy,
    private readonly commonService: CommonService
  ) {
    super(injector)
  }
  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const leadId = params['leadId'];
      if (leadId) {
        this.leadId = Number(leadId);
        this.getLeadDetails();
        this.getMeetingDetails();
        this.getNotes();
        this.getCallDetails()
      }

    })


  }
  getLeadDetails() {

    this.isLoading = true;
    this._leadsService.getLeadDetails(this.leadId).subscribe((res) => {
      this.leadDetails = res;
      this.isLoading = false;
    })
  }

  getMeetingDetails() {

    this._leadsService.getMeetingDetails(this.leadId).subscribe((res) => {
      this.meetingDetails = res;
    })
  }
  getCallDetails() {

    this._leadsService.getCallDetails(this.leadId).subscribe((res) => {
      this.calldetails = res;
    })
  }

  saveNote() {
    this.noteDetail.leadId = this.leadId;
    this._notesSerive.createNotes(this.noteDetail).subscribe((res) => {
      this.notify.success("Saved Successfully");
      this.noteDetail.note = "";
      this.getNotes();
    })
  }

  getNotes() {
    this._notesSerive.getNotes(this.leadId).subscribe((res) => {
      this.noteDetails = res;
    })
  }
  async fetchRecording(call) {
    window.open(`${AppConsts.remoteServiceBaseUrl}/api/CallDetail/GetRecording?callId=` + call.id)
  }
  viewCallLogs() {
    // Pass the phoneNumber as a query parameter
    this.router.navigate(['app/inbound-call'], { queryParams: { leadId: this.leadId } });
  }
  bulkCall() {
    const phone = this.leadDetails.customerPhoneNumber;

    // Validate phone format: starts with '+' followed by 10-15 digits only
    const hasCountryCode = /^\+\d{10,15}$/.test(phone);

    if (!hasCountryCode) {
      this.notify.error('Phone number must include a country code (e.g., +1, +91).');
      return;
    }

    let leadData = new SendCallDTO()
    leadData.customerName = this.leadDetails.customerName;
    leadData.customerNumber = this.leadDetails.customerPhoneNumber;
    leadData.industry = this.appSession.tenant.industry;
    leadData.leadId = this.leadDetails.id;

    this.callService.call(leadData).subscribe(res => {
      this.notify.info("Call Enqueue");
    }, error => {
      this.notify.error(error?.message ?? "Failed to initiate call");
    })
  }
  toggleEdit() {
    this.editMode = !this.editMode;
  }

  validatePhoneNumber(phoneNumber: string): boolean {
    // Check if it starts with a valid country code and contains only digits after
    const validCountryCode = this.commonService.countries.some(country =>
      phoneNumber.startsWith(country.phoneCode) &&
      /^\+\d{10,15}$/.test(phoneNumber)
    );
    return validCountryCode;
  }
  validatefullname(name: string): boolean {
    if (name?.toLowerCase().includes('admin'))
      return false;
    else
      return true;
  }
  updateLeadDetails() {
    this.isLoading = true;
    const name = this.leadDetails.customerName;
    if (!this.validatefullname(name)) {
      this.isLoading = false;
      this.notify.error("Full name cannot contain the word 'admin'.");
      return;
    }
    if (!this.validatePhoneNumber(this.leadDetails.customerPhoneNumber)) {
      this.isLoading = false;
      this.notify.error("Please enter a valid phone number with country code and a maximum length of 15 digits.");
      return;
    }
    if (this.leadDetails.customerName.length < 3) {
      this.isLoading = false;
      this.notify.error("Please enter atleast 3 characters.");
      return;
    }
    this._leadsService.updateLead(this.leadDetails).subscribe(
      (res) => {
        this.isLoading = false;
        this.notify.success("Updated Successfully");
        this.toggleEdit();
      },
      (error) => {
        this.isLoading = false;
        console.error("API Error:", error);
        this.notify.error(error?.message ?? "Error updating lead details.");
      }
    );
  }


  removeSpaces(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.noteDetail.note = input.value.trim();

  }
  backToList() {
    this.router.navigate(["app/leads"]);
  }
  validateNumberInput(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const char = event.key;

    // Allow digits always
    if (/^\d$/.test(char)) {
      return;
    }

    // Allow '+' only as the first character and only if not already present
    if (char === '+' && input.value.length === 0 && !input.value.includes('+')) {
      return;
    }

    event.preventDefault();
  }
  checkCustomerName(): void {
    let name = this.leadDetails.customerName ?? '';
    name = name.replace(/\s+/g, ' ').trim();
    name = name.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
    this.leadDetails.customerName = name;
    this.isCustomerNameValid = /^[A-Za-z][a-zA-Z\s'.-]*$/.test(name);
  }
  get formattedDuration(): string {
    const duration = this.calldetails?.duration;
    return (duration != null && !isNaN(duration)) ? Number(duration).toFixed(2) : '';
  }

}







