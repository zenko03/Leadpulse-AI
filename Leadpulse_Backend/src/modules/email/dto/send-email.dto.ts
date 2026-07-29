import { IsString, IsEmail, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class SendEmailDto {
    @IsEmail()
    to: string;

    @IsString()
    subject: string;

    @IsString()
    body: string;

    @IsString()
    @IsOptional()
    leadId?: string;

    @IsString()
    @IsOptional()
    workspaceId?: string;

    @IsString()
    @IsOptional()
    recipientName?: string;

    @IsString()
    @IsOptional()
    storeName?: string;
}

export class SendBulkEmailDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SendEmailDto)
    emails: SendEmailDto[];
}
