import {
    Injectable,
    Logger,
    InternalServerErrorException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, timeout, catchError } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class ProcessorService {
    private readonly logger = new Logger(ProcessorService.name);

    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
    ) {}

    async processData() {
        const sourceUrl = this.configService.get<string>('API_SOURCE_URL');
        const destUrl = this.configService.get<string>('API_DEST_URL');
        const token = this.configService.get<string>('API_DEST_TOKEN');
        const timeoutValue = Number(
            this.configService.get<string>('HTTP_TIMEOUT'),
        );

        if (!sourceUrl || !destUrl) {
            throw new InternalServerErrorException('API URLs not configured');
        }

        try {
            this.logger.log('Calling source API...');

            const response = await firstValueFrom(
                this.httpService.get(sourceUrl).pipe(
                    timeout(timeoutValue || 5000),
                    catchError((error: AxiosError) => {
                        this.logger.error('Source API error', error.message);
                        throw new InternalServerErrorException('Source API failed');
                    }),
                ),
            );

            const processed = response.data.slice(0, 5).map((item: any) => ({
                id: item.id,
                title: item.title.toUpperCase(),
            }));

            this.logger.log('Sending processed data to destination API...');

            const secondResponse = await firstValueFrom(
                this.httpService
                    .post(
                        destUrl,
                        { results: processed },
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        },
                    )
                    .pipe(
                        timeout(timeoutValue || 5000),
                        catchError((error: AxiosError) => {
                            this.logger.error('Destination API error', error.message);
                            throw new InternalServerErrorException(
                                'Destination API failed',
                            );
                        }),
                    ),
            );

            return {
                status: 'success',
                sentData: processed,
                destinationResponse: secondResponse.data,
            };
        } catch (error) {
            this.logger.error('Unexpected error', error);
            throw error;
        }
    }
}
