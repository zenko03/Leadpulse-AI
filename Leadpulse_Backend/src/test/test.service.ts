import { Injectable } from '@nestjs/common';

@Injectable()
export class TestService {
    constructor() {
        console.log('✅ TestService initialized');
    }

    getHello(): string {
        return 'Hello from TestService!';
    }
}
