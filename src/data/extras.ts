import type { ExtraService } from '../types/booking';

/**
 * Serviços adicionais opcionais (ex.: cesta de café da manhã, decoração romântica,
 * fornecimento de lenha para fogueira).
 * Mantido vazio até a confirmação comercial do proprietário.
 */
export const EXTRA_SERVICES: ExtraService[] = [];

export function getActiveExtraServices(): ExtraService[] {
  return [...EXTRA_SERVICES]
    .filter((service) => service.active && service.status === 'confirmed')
    .sort((a, b) => a.order - b.order);
}
