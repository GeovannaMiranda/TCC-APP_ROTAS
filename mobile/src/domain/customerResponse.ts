import type { CustomerResponse } from '@/types/domain';

export interface CustomerResponseView {
  icon: string;
  title: string;
  text: string;
}

export function describeCustomerResponse(response: CustomerResponse): CustomerResponseView {
  switch (response.type) {
    case 'leave_with_neighbor':
      return { icon: 'home-account', title: 'Cliente ausente', text: `Entregar ao vizinho: ${response.neighbor}` };
    case 'return_package':
      return { icon: 'keyboard-return', title: 'Cliente ausente', text: 'Voltar com o pacote.' };
  }
}
