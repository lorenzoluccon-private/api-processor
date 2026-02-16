import { Test, TestingModule } from '@nestjs/testing';
import { ProcessorController } from './processor.controller';
import { ProcessorService } from './processor.service';

describe('ProcessorController (Unit)', () => {
  let controller: ProcessorController;

  const mockService = {
    processData: jest.fn().mockResolvedValue({
      status: 'success',
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProcessorController],
      providers: [
        { provide: ProcessorService, useValue: mockService },
      ],
    }).compile();

    controller = module.get<ProcessorController>(ProcessorController);
  });

  it('should return service result', async () => {
    const result = await controller.runProcess();
    expect(result.status).toBe('success');
  });
});
