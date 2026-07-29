import { IsString, IsArray, IsEnum, IsNotEmpty, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class ScrapingTargetDto {
    @IsString()
    @IsNotEmpty()
    input: string; // @username or URL

    @IsEnum(['tiktok', 'instagram', 'shopify'])
    platform: 'tiktok' | 'instagram' | 'shopify';
}

export class CreateScrapingJobDto {
    @IsString()
    @IsOptional() // Optional because it comes from JWT token
    workspaceId?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ScrapingTargetDto)
    targets: ScrapingTargetDto[];
}
