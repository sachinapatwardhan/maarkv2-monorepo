import { Component } from '@angular/core';
import { AssignmentRetailer } from '../shared/assignment-workspace.models';
import { AssignmentWorkspaceStore } from '../shared/assignment-workspace.store';

@Component({
  selector: 'app-agent-network-tab',
  templateUrl: './agent-network-tab.component.html',
  styleUrls: ['./agent-network-tab.component.scss'],
})
export class AgentNetworkTabComponent {
  selectedAgentId: string | null = null;
  search = '';
  selectedRetailerIds: string[] = [];
  notice = '';
  noticeTone: 'success' | 'error' = 'success';

  constructor(public readonly store: AssignmentWorkspaceStore) {
    this.selectedAgentId = this.store.getAgents()[0]?.id ?? null;
  }

  get agents() {
    return this.store.getAgents();
  }

  get assignedRetailers(): AssignmentRetailer[] {
    return this.store
      .getRetailers()
      .filter((retailer) => retailer.agentId === this.selectedAgentId);
  }

  get availableRetailers(): AssignmentRetailer[] {
    const query = this.search.trim().toLowerCase();

    return this.store
      .getRetailers()
      .filter((retailer) => retailer.approvalStatus === 'approved' && !retailer.agentId)
      .filter((retailer) => {
        if (!query) {
          return true;
        }
        return [retailer.name, retailer.city, retailer.region, retailer.email]
          .join(' ')
          .toLowerCase()
          .includes(query);
      });
  }

  toggleRetailer(retailerId: string, checked: boolean): void {
    this.selectedRetailerIds = checked
      ? [...this.selectedRetailerIds, retailerId]
      : this.selectedRetailerIds.filter((id) => id !== retailerId);
  }

  attachSelected(): void {
    const result = this.store.linkRetailersToAgent(this.selectedAgentId, this.selectedRetailerIds);
    this.setNotice(result.success, result.message);
    if (result.success) {
      this.selectedRetailerIds = [];
    }
  }

  detachRetailer(retailerId: string): void {
    const result = this.store.detachRetailer(retailerId);
    this.setNotice(result.success, result.message);
  }

  isSelected(retailerId: string): boolean {
    return this.selectedRetailerIds.includes(retailerId);
  }

  private setNotice(success: boolean, message: string): void {
    this.notice = message;
    this.noticeTone = success ? 'success' : 'error';
  }
}
