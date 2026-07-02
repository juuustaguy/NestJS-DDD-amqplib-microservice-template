import { Controller, Get, HttpCode } from '@nestjs/common';

@Controller()
export class AppController {
    @Get('index')
    @HttpCode(200)
    public index(): string {
        return 'Hello, World!';
    }
}
