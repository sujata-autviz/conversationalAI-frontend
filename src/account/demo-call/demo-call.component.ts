import { Component } from '@angular/core';
import { ServiceProxy, DemoCallDTO } from '@shared/service-proxies/service-proxies';
import { CommonService } from '@shared/commonservice/common-logic.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-demo-call',
  templateUrl: './demo-call.component.html',
  styleUrls: ['./demo-call.component.css']
})
export class DemoCallComponent {
  demoCall: DemoCallDTO = new DemoCallDTO();
  isLoading = false;
  countryCodes = [];
  selectedCountryCode: any = "+91";
  customerNumber: any;
  showModal: boolean = false;
  constructor(private readonly callService: ServiceProxy, public commonService: CommonService) {
    this.countryCodes = this.commonService.countries;
  }

  allowOnlyAlphabets(event: KeyboardEvent) {
    const char = event.key;
    const input = (event.target as HTMLInputElement).value;

    const isValidChar = /^[a-zA-Z.'-]$/.test(char);
    const isSpace = char === ' ';
    const lastCharIsSpace = input.endsWith(' ');

    // Block emojis and special Unicode characters
    const emojiRegex = /\p{Emoji}|\p{Emoji_Presentation}|\p{Extended_Pictographic}/u;
    if (emojiRegex.test(char)) {
      event.preventDefault();
      return;
    }

    // Block multiple spaces
    if (isSpace && lastCharIsSpace) {
      event.preventDefault();
      return;
    }

    // Block all other invalid characters
    if (!isValidChar && !isSpace) {
      event.preventDefault();
    }
  }

  capitalizeWords(name: string): string {
    return name
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase())
      .replace(/\s+/g, ' ')
      .trim();
  }
  
  validatefullname(name: string): boolean {
    if (name?.toLowerCase().includes('admin'))
      return false;
    else
      return true;
  }
  enqueueCall() {
    const name = this.demoCall.customerName;
    if (!this.validatefullname(name)) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: "Full name cannot contain the word 'admin'.",
      });

      return;
    }
    this.customerNumber = this.customerNumber.replace(/[\s-]/g, '');
    if (this.customerNumber && this.demoCall.customerName) {
      // Show confirmation dialog before proceeding
      Swal.fire({
        title: 'Confirm Call',
        text: `Are you sure you want to place a call ?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, place call',
        cancelButtonText: 'Cancel'
      }).then((result) => {
        if (result.isConfirmed) {
          // User confirmed, proceed with call
          this.isLoading = true;
          this.demoCall.customerNumber = this.selectedCountryCode + this.customerNumber;
          this.showModal = true;
          this.callService.demo(this.demoCall).subscribe(
            res => {
              Swal.fire({
                icon: 'success',
                title: 'Success',
                text: 'Call Enqueued',
              });
              this.demoCall.customerNumber = this.demoCall.customerNumber.replace(this.selectedCountryCode, "");
              this.isLoading = false;
            },
            err => {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'An error occurred while enqueuing the call.',
              });
              this.demoCall.customerNumber = this.demoCall.customerNumber.replace(this.selectedCountryCode, "");
              this.isLoading = false;
            }
          );
        }
      });
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Input',
        text: 'An error occurred while enqueuing the call.',
      });
      this.demoCall.customerNumber = this.demoCall.customerNumber.replace(this.selectedCountryCode, "");
      this.isLoading = false;
    }
  }
  moveCursorToStart(event: FocusEvent) {
    const input = event.target as HTMLInputElement;
    setTimeout(() => {
      if (input.setSelectionRange) {
        input.setSelectionRange(0, 0); // Move cursor to the start
      }
    });
  }

  validateNumberInput(event: KeyboardEvent) {
    const char = event.key;
    if (!/^\d$/.test(char)) {
      event.preventDefault();
    }
  }

  closeImageUploadModal(): void {
    this.showModal = false;
    // this.selectedImage = null;
  }
}
