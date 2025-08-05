import { Component } from '@angular/core';
import { BillingTransactionComponent } from '@app/billing-transaction/billing-transaction.component';
import { IntegrationComponent } from '@app/integration/integration.component';
import { PlanselectionComponent } from '@app/planselection/planselection.component';
import { TopUpsComponent } from '@app/top-ups/top-ups.component';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-setting-tabs',
  templateUrl: './setting-tabs.component.html',
  styleUrls: ['./setting-tabs.component.css']
})
export class SettingTabsComponent {
  activeTabIndex: number = 0;
  tabs = [
    { header: 'Plans', component: PlanselectionComponent, key: 'plans' },
    { header: 'Top-Ups', component: TopUpsComponent, key: 'topups' },
    { header: 'Transactions', component: BillingTransactionComponent, key: 'transactions' },
    { header: 'Integration', component: IntegrationComponent, key: 'integration' }
  ];


  constructor(private readonly router: Router, private readonly route: ActivatedRoute) {}

  ngOnInit() {
    // Get tab from query params when component initializes
    this.route.queryParams.subscribe(params => {
      const tab = params['tab'];
      if (tab) {
        const index = this.tabs.findIndex(t => t.key === tab);
        this.activeTabIndex = index !== -1 ? index : 0;
      }
    });
  }

  onTabChange(event: any) {
    this.activeTabIndex = event.index; // Update selected tab index
    const selectedTab = this.tabs[event.index].key;

    // Update query params without reloading
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: selectedTab },
      queryParamsHandling: 'merge',
    });
  }
}
