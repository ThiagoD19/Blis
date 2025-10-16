import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

import {
  NormalizedFareFamily,
  NormalizedFlight,
  NormalizedSegment,
} from '../../domain/value-objects/normalized-flight.vo';
import { IProviderAdapter } from './provider-adapter.interface';

const PROVIDER_NAME = 'ProviderB';
const DOTNET_DATE_REGEX = /Date\((\d+)([-+]\d{4})\)/;
const TIMEZONE_SEPARATOR_LENGTH = 3;
const PAD_LENGTH = 2;

/**
 * Adapter para Provider B
 * Normaliza dados do formato do ProviderB para o formato unificado
 *
 * Características do ProviderB:
 * - Datas: Formato .NET Date(timestamp-timezone)
 * - Estrutura: ViagensTrecho[] > Voos[] aninhados
 * - Classes: ListaDeClasses[] dentro de cada voo
 */
@Injectable()
export class ProviderBAdapter implements IProviderAdapter {
  normalize(data: any, direction: 'OUTBOUND' | 'INBOUND'): NormalizedFlight[] {
    const viagensKey = direction === 'OUTBOUND' ? 'ViagensTrecho1' : 'ViagensTrecho2';

    if (!data[viagensKey]) {
      return [];
    }

    return data[viagensKey].map((viagem: any) => this.buildNormalizedFlight(viagem, direction));
  }

  private buildNormalizedFlight(viagem: any, direction: 'OUTBOUND' | 'INBOUND'): NormalizedFlight {
    return {
      id: uuidv4(),
      direction,
      segments: this.buildSegments(viagem),
      totalPrice: parseFloat(viagem.Preco.Total.toString()),
      currency: viagem.Preco.Moeda,
      providerId: `${viagem.Id}`,
      providerName: PROVIDER_NAME,
    };
  }

  private buildSegments(viagem: any): NormalizedSegment[] {
    return viagem.Voos.map((voo: any) => ({
      carrier: voo.Companhia.Codigolata,
      flightNumber: voo.Numero,
      origin: viagem.Origem.Codigolata,
      destination: viagem.Destino.Codigolata,
      departureTime: this.convertDotNetDateToISO(voo.DataSaida),
      arrivalTime: this.convertDotNetDateToISO(voo.DataChegada),
      durationMinutes: viagem.DuracaoMinutos,
      fareFamilies: this.normalizeFareFamilies(
        voo.ListaDeClasses,
        voo.BagagemQuantidade,
        voo.BagagemPeso,
      ),
    }));
  }

  private convertDotNetDateToISO(dotNetDate: string): string {
    const match = dotNetDate.match(DOTNET_DATE_REGEX);

    if (!match) {
      throw new Error(`Invalid .NET date format: ${dotNetDate}`);
    }

    const [, timestampStr, timezone] = match;
    const date = new Date(parseInt(timestampStr));

    return this.formatDateToISO(date, timezone);
  }

  private formatDateToISO(date: Date, timezone: string): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(PAD_LENGTH, '0');
    const day = String(date.getDate()).padStart(PAD_LENGTH, '0');
    const hours = String(date.getHours()).padStart(PAD_LENGTH, '0');
    const minutes = String(date.getMinutes()).padStart(PAD_LENGTH, '0');
    const seconds = String(date.getSeconds()).padStart(PAD_LENGTH, '0');

    const formattedTimezone = this.formatTimezone(timezone);

    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${formattedTimezone}`;
  }

  private formatTimezone(timezone: string): string {
    const tzHours = timezone.substring(0, TIMEZONE_SEPARATOR_LENGTH);
    const tzMinutes = timezone.substring(TIMEZONE_SEPARATOR_LENGTH);
    return `${tzHours}:${tzMinutes}`;
  }

  private normalizeFareFamilies(
    classes: any[],
    baggageQty?: number,
    baggageWeight?: number,
  ): NormalizedFareFamily[] {
    return classes.map((classe) => ({
      name: classe.Familia,
      class: classe.Classe,
      price: parseFloat(classe.Preco.Total.toString()),
      currency: classe.Preco.Moeda,
      baggageIncluded: classe.BagagemInclusa || false,
      baggageQuantity: classe.BagagemInclusa ? baggageQty : undefined,
      baggageWeight: classe.BagagemInclusa ? baggageWeight : undefined,
    }));
  }
}

