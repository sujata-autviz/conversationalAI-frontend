import { Component, Injector, ChangeDetectorRef, OnInit, ViewChild, ElementRef, ViewChildren, QueryList } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import {
  PagedRequestDto
} from '@shared/paged-listing-component-base';
import {  CallDTO, CallEnum, CallServiceServiceProxy } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { CallEnumState } from '@shared/AppEnums';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';


class PagedCallsRequestDto extends PagedRequestDto {
  keyword: string;
}

@Component({
  templateUrl: './inbound.component.html',
  styleUrls: ['./inbound.component.scss'],
  animations: [appModuleAnimation()]
})
export class InboundComponent extends AppComponentBase implements OnInit {
  calls = [];
  keyword = '';
  selectedTab: CallEnum = undefined;
  isTableLoading = false;
  totalItems: any;
  skipCount: any = 0
  maxResultCount: any = 0
  dateRange = {
    start: moment().startOf('month'),
    end: moment().endOf('month')
  };
  isFirstCall = false;
  callingType = CallEnumState
  bsModalRef: BsModalRef;
  modalContent: { title: string; content: string } = { title: '', content: '' };
  popupContentIndex: number;
  callDetails: any = {};
  leadId = 0;
  isLoading = false;
  @ViewChildren('audioRef') audioPlayers!: QueryList<ElementRef<HTMLAudioElement>>;
  @ViewChild('chatContainer') chatContainer!: ElementRef;

  constructor(
    injector: Injector,
    private readonly _callService: CallServiceServiceProxy,
    private readonly _modalService: BsModalService,
    private readonly router: Router,
    cd: ChangeDetectorRef,
    private readonly http: HttpClient,
    private readonly route: ActivatedRoute
  ) {
    super(injector);
  }

  ngOnInit(): void {
    
    this.route.queryParams.subscribe((params) => {
      this.leadId = params['leadId'];
      this.getCallLogsInsights();
    });    
  }

  onPlay(currentAudio: HTMLAudioElement) {
    this.audioPlayers.forEach(audioRef => {
      const audio = audioRef.nativeElement;
      if (audio !== currentAudio) {
        audio.pause();
        audio.currentTime = 0;
      }
    });
  }

  ngAfterViewChecked(): void {
    // If the modal is open and the scroll container exists, scroll it to top
    if (this.chatContainer && this.popupContentIndex != null) {
      this.scrollToTop();
    }
  }

  scrollToTop(): void {
    // Ensures scroll position is reset after modal is opened
    this.chatContainer.nativeElement.scrollTop = 0;
  }

  protected delete(entity: CallDTO): void {
    // Delete functionality for call history (if applicable)
  }

  onDateRangeChanged(range: { start: moment.Moment; end: moment.Moment }): void {
    this.dateRange = range;
    this.getCalls();  // Fetch the data again with the updated date range
  }
  onTabChange(tab): void {
    this.selectedTab = tab;
    // this.refresh();
  }


  getCalls() {
    if (!this.isFirstCall) {
      this.isFirstCall = true;
      return;
    }
    this.isLoading= true
    this._callService
      .getAllCalls(this.keyword, this.selectedTab, this.dateRange.start, this.dateRange.end, this.leadId,
        this.skipCount, this.maxResultCount).subscribe((res) => {
         this.isLoading = false;
          this.calls = res.items;
          this.totalItems = res.totalCount;
        }),
        (error) => {
          this.isLoading = false;
         
        }
  }
  fetchRecording(callDetails) {
    this.isLoading = true;
    this._callService.getRecording(callDetails.id).subscribe(data => {
        this.isLoading = false;
        if (data) {
          callDetails['audio'] = data;         
        }
      }, error => {
        this.isLoading = false;
      })
  }
  
  getCallLogsInsights(): void {
    
    this.isLoading = true;
    
    this._callService.getCallLogsInsights(this.keyword,this.selectedTab,this.dateRange.start,
      this.dateRange.end,this.leadId
    ).subscribe({
      next: (res) => {
        this.callDetails = res;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
      }
    });
  }
  viewCallDetails(callId: string) {

    this.router.navigate(['app/call-details'], { queryParams: { callId: callId } });
  }
  onFilterChange(event) {
    this.getCalls();
  }
  onClear() {
    this.keyword = '';
    this.dateRange = {
          start: moment().startOf('month'),
          end: moment().endOf('month')
        }
    this.getCalls();
  }
  callingDetails(event) {
    this.skipCount = event.first;
    this.maxResultCount = event.rows;
    this.getCalls();
  }
  removeSpecialCharacters(call) {
    call.transcript.forEach(element => {
      element.text = element.text.replace("<", '').replace(">", ''); 
    }); 
    
  }
}