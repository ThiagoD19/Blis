import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

import {
  NormalizedFareFamily,
  NormalizedFlight,
  NormalizedSegment,
} from '../../domain/value-objects/normalized-flight.vo';
import { IProviderAdapter } from './provider-adapter.interface';

const PROVIDER_NAME = 'ProviderA';
const DEFAULT_TIMEZONE = '-03:00';
const DEFAULT_DURATION = '0';
const DEFAULT_TIME = ['00', '00'];

/**
 * Adapter para Provider A
 * Normaliza dados do formato do ProviderA para o formato unificado
 *
 * Características do ProviderA:
 * - Datas: DD/MM/YYYY HH:MM
 * - Estrutura: Viagens[] + TrechosViagem[] separados
 * - Classes: listaDeClasses[] por trecho
 */
@Injectable()
export class ProviderAAdapter implements IProviderAdapter {
  normalize(data: any, direction: 'OUTBOUND' | 'INBOUND'): NormalizedFlight[] {
    const voosKey = direction === 'OUTBOUND' ? 'VoosIda' : 'VoosVolta';

    if (!data[voosKey]) {
      return [];
    }

    const normalizedFlights: NormalizedFlight[] = [];

    for (const vooGroup of data[voosKey]) {
      for (const viagem of vooGroup.Viagens) {
        const trechos = this.findRelatedTrechos(data.TrechosViagem, viagem.ViagensId);

        if (trechos.length === 0) {
          continue;
        }

        const flight = this.buildNormalizedFlight(viagem, trechos, direction);
        normalizedFlights.push(flight);
      }
    }

    return normalizedFlights;
  }

  private findRelatedTrechos(allTrechos: any[], viagemId: number): any[] {
    return allTrechos.filter((trecho) => trecho.ViagensId === viagemId);
  }

  private buildNormalizedFlight(
    viagem: any,
    trechos: any[],
    direction: 'OUTBOUND' | 'INBOUND',
  ): NormalizedFlight {
    return {
      id: uuidv4(),
      direction,
      segments: this.buildSegments(trechos, viagem.duracaoTotalFiltro),
      totalPrice: parseFloat(viagem.totalTipado.toString()),
      currency: viagem.moedaTipado,
      providerId: `${viagem.ViagensId}`,
      providerName: PROVIDER_NAME,
    };
  }

  private buildSegments(trechos: any[], duracaoTotalFiltro: string): NormalizedSegment[] {
    return trechos.map((trecho) => ({
      carrier: trecho.companhiaAerea,
      flightNumber: trecho.voo,
      origin: trecho.aeroportoOrigem,
      destination: trecho.aeroportoDestino,
      departureTime: this.convertDateToISO(trecho.dataPartida),
      arrivalTime: this.convertDateToISO(trecho.dataChegada),
      durationMinutes: parseInt(duracaoTotalFiltro || DEFAULT_DURATION),
      fareFamilies: this.normalizeFareFamilies(trecho.listaDeClasses),
    }));
  }

  private convertDateToISO(dateStr: string): string {
    const [datePart, timePart] = dateStr.split(' ');
    const [day, month, year] = datePart.split('/');
    const [hour, minute] = timePart ? timePart.split(':') : DEFAULT_TIME;

    return `${year}-${month}-${day}T${hour}:${minute}:00${DEFAULT_TIMEZONE}`;
  }

  private normalizeFareFamilies(classes: any[]): NormalizedFareFamily[] {
    return classes.map((classe) => ({
      name: classe.Familia,
      class: undefined,
      price: parseFloat(classe.Preco.Total.toString()),
      currency: classe.Preco.Moeda,
      baggageIncluded: classe.BagagemInclusa || false,
      baggageQuantity: classe.BagagemQuantidade,
      baggageWeight: classe.BagagemPeso,
    }));
  }
}

