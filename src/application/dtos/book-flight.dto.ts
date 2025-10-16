import { Type } from 'class-transformer';
import { IsEmail, IsString, IsUUID, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class PassengerDto {
  @ApiProperty({ example: 'João', description: 'Primeiro nome' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Silva', description: 'Sobrenome' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: 'joao.silva@email.com', description: 'Email do passageiro' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '12345678900', description: 'Documento (CPF/Passaporte)' })
  @IsString()
  documentNumber: string;
}

export class BookFlightDto {
  @ApiProperty({
    example: '770e8400-e29b-41d4-a716-446655440002',
    description: 'ID da opção tarifada',
  })
  @IsUUID()
  pricedOptionId: string;

  @ApiProperty({
    description: 'Dados do passageiro',
    type: PassengerDto,
  })
  @ValidateNested()
  @Type(() => PassengerDto)
  passenger: PassengerDto;
}

