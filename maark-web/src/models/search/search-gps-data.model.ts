export class SearchGpsDataModel {
  startDate?: Date | null = new Date(
    new Date().setDate(new Date().getDate() - 1)
  );
  endDate?: Date | null = new Date();

  deviceId?: string = '';
  anddeviceId? = true;

  close?: boolean = true;
}
