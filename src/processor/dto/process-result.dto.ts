import { IsArray, IsNumber, IsString } from 'class-validator';

export class ProcessedItemDto {
  @IsNumber()
  id: number;

  @IsString()
  title: string;
}

export class ProcessResultDto {
  @IsArray()
  results: ProcessedItemDto[];
}
