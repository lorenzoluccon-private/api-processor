import { Controller, Get } from '@nestjs/common';
import { ProcessorService } from './processor.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Processor')
@Controller('processor')
export class ProcessorController {
    constructor(private readonly processorService: ProcessorService) {}

    @Get()
    @ApiOperation({ summary: 'Run data processing flow' })
    @ApiResponse({ status: 200, description: 'Process completed successfully' })
    @ApiResponse({ status: 500, description: 'Internal server error' })
    async runProcess() {
        return this.processorService.processData();
    }
}
