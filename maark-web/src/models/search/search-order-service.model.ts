export class SearchOrderServiceModel {
  startDate?: Date | null = new Date(
    new Date().setDate(new Date().getDate() - 1)
  );
  endDate?: Date | null = new Date();

  orderServiceStatus?: string = '';
  andOrderServiceStatus? = true;

  country? = [];
  andCountry? = true;
  countryNames?: string;

  close?: boolean = true;
}
