import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class FlexiroamService {
  private readonly apiUrl = 'https://solutions-api.flexiroam.com/v1/public/client/subscriptions';


  constructor(private readonly httpService: HttpService) {}

  async getSubscriptions(apiKey:string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(this.apiUrl, {
          headers: { 'x-api-key': apiKey },
        }),
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching subscriptions:', error.response?.data || error.message);
      throw error;
    }
  }
}
