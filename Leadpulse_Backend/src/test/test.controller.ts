import { Controller, Get } from '@nestjs/common';
import { TestService } from './test.service';

@Controller('test')
export class TestController {
    constructor(private readonly testService: TestService) {
        console.log('✅ TestController initialized - Service injected:', !!this.testService);
    }

    @Get()
    getHello() {
        return this.testService.getHello();
    }
}
