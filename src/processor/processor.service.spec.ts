import { Test, TestingModule } from '@nestjs/testing';
import { ProcessorService } from './processor.service';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { of } from 'rxjs';

describe('ProcessorService (Unit)', () => {
  let service: ProcessorService;

  const mockHttpService = {
    get: jest.fn(),
    post: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const config = {
        API_SOURCE_URL: 'http://source',
        API_DEST_URL: 'http://dest',
        API_DEST_TOKEN: 'token',
        HTTP_TIMEOUT: '5000',
      };
      return config[key];
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProcessorService,
        { provide: HttpService, useValue: mockHttpService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<ProcessorService>(ProcessorService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should process and forward data', async () => {
    mockHttpService.get.mockReturnValue(
        of({
          data: [
            { id: 1, title: 'ciao' },
            { id: 2, title: 'hello' },
          ],
        }),
    );

    mockHttpService.post.mockReturnValue(
        of({ data: { ok: true } }),
    );

    const result = await service.processData();

    expect(result.status).toBe('success');
    expect(result.sentData[0].title).toBe('CIAO');
    expect(mockHttpService.post).toHaveBeenCalledTimes(1);
  });

  it('should throw if source API fails', async () => {
    mockHttpService.get.mockImplementation(() => {
      throw new Error('fail');
    });

    await expect(service.processData()).rejects.toThrow();
  });
});
