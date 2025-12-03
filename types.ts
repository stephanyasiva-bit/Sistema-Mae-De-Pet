
export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  cpf?: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string; // e.g., Tosador, Banhista, Veterinário
  phone: string;
  color?: string; // For UI identification
}

export interface VaccinationRecord {
  id: string;
  vaccine: string;
  date: string;
}

export interface UploadedFile {
  id: string;
  name: string;
  dataUrl: string;
}

export interface PolyvalentVaccine {
  type: 'V8' | 'V10' | 'V12' | 'V14' | '';
  date: string;
}

export interface PetHealthInfo {
  polyvalentVaccine?: PolyvalentVaccine;
  rabiesVaccineDate?: string;
  lastDewormingDate?: string;
  fleaTickControlDate?: string;
  comorbidities?: string;
  lastUpdated?: string;
}

export interface Pet {
  id: string;
  rg: string;
  name: string;
  species: 'Canina' | 'Felina' | 'Pássaro' | 'Roedor' | 'Outro';
  breed: string;
  color?: string;
  birthDate: string;
  ownerId: string;
  age: string;
  size: 'Pequeno' | 'Médio' | 'Grande';
  sex: 'Macho' | 'Fêmea';
  photo?: string;
  
  healthInfo?: PetHealthInfo;
  
  vaccinationHistory?: VaccinationRecord[];
  diseaseHistory?: string;
  observations?: string;
  uploadedFiles?: UploadedFile[];
}

export type NewPet = Omit<Pet, 'id' | 'rg'>;

export interface Product {
  id:string;
  name: string;
  description: string;
  price: number;
  quantityInStock: number;
  sku: string;
  expirationDate?: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
}

export interface Procedure {
  id: string;
  petId: string;
  serviceId: string;
  date: string;
  notes: string;
  cost: number;
}

export interface SaleItem {
    id: string; // product or service id
    name: string;
    quantity: number;
    unitPrice: number;
    type: 'product' | 'service';
}

export interface Sale {
  id: string;
  date: string;
  items: SaleItem[];
  total: number;
  clientId: string;
  petId: string;
  paymentMethod: 'cartao_credito' | 'cartao_debito' | 'dinheiro' | 'pix';
}

export interface Expense {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
}

export interface ServiceOrder {
  id: string;
  petId: string;
  date: string;
  time: string;
  scheduled: 'sim' | 'encaixe';
  deliveryForecast: string;
  price: number;
  paymentMethod: 'cartao_credito' | 'cartao_debito' | 'dinheiro' | 'pix';
  paidOnDelivery: boolean;
  taxiDog: boolean;
  taxiDogPrice?: number;
  petAge: string;
  petSize: 'Pequeno' | 'Médio' | 'Grande';
  ownerCpf: string;
  serviceType: 'avulso' | 'pacote_mensal' | 'pacote_quinzenal';
  attachment?: string;
  attachments?: string[];
  employeeId?: string;

  behavior?: 'calmo' | 'agitado' | 'agressivo';
  behaviorNotes?: string;

  skin: 'integra' | 'nao_integra';
  coat: 'integros' | 'nao_integros' | 'danificados';
  ears: 'integros' | 'nao_integros';
  eyes: 'integros' | 'nao_integros';
  generalAppearanceNotes: string;

  vaccineUpToDate: 'em_dia' | 'atrasada';
  vaccineCardPresented: boolean;
  dewormed: boolean;
  parasites: 'carrapato_pulga' | 'nao';
  careNotes: string;

  estheticServices: {
    banho: boolean;
    hidratacao: boolean;
    tonalizacao: boolean;
    desembolo: boolean;
    retiradaCarrapichos: boolean;
    tosaHigienica: boolean;
    tosaMaquina: boolean;
    tosaRaspada: boolean;
    tosaBebe: boolean;
    tosaTesoura: boolean;
    corteUnha: boolean;
    limpezaOuvidos: boolean;
    escovacaoDentaria: boolean;
    perfume: boolean;
    gravataLaco: boolean;
  };

  hairLength: '1cm' | '2cm' | '3cm' | null;
  pawGrooming: 'arredondar' | 'raspar' | null;
  earGrooming: 'aparar' | 'raspar' | 'depilar' | null;
  snoutGrooming: 'aparar' | 'raspar' | null;
  headGrooming: 'franja' | 'raspar' | 'arredondar' | 'chanel' | null;
  tailGrooming: 'pompom' | 'aparar' | null;
  estheticServicesNotes: string;
}

export interface ExtraServiceRecord {
  date: string;
  service: 'desembolo' | 'tosa';
}

export interface MonthlyPackage {
  id: string;
  petId: string;
  value: number;
  paymentDay: string;
  firstBathPaid: 'sim' | 'nao';
  actualPaymentDate?: string;
  paymentMethod: 'dinheiro' | 'cartao_credito' | 'cartao_debito' | 'pix';
  status: 'ativo' | 'inativo' | 'concluido';
  additionalServices: {
    desembolo: { active: boolean; date?: string };
    tosa: { active: boolean; date?: string };
  };
  taxiDog: 'sim' | 'nao';
  vaccination: 'em_dia' | 'atrasada';
  dewormed: 'sim' | 'nao';
  parasiteControl: 'em_dia' | 'nao';
  weekDay: 'ter' | 'qua' | 'qui' | 'sex' | 'sab';
  scheduleTime: string;
  bath1: string;
  bath2: string;
  bath3: string;
  bath4: string;
  renewalDate: string;
  contractDate: string;
  extraServicesHistory?: ExtraServiceRecord[];
  attachment?: string; // Base64 string of contract scan/photo
}

export interface Appointment {
  id: string;
  petId: string;
  clientId: string;
  date: string;
  time: string;
  services: string[];
  origin: 'Recepção' | 'Táxi';
  isPackage: boolean;
  notes?: string;
  status: 'Aguardando' | 'No Canil' | 'Banho' | 'Secando' | 'Tosando' | 'Foto' | 'Pronto' | 'Concluído' | 'Finalizado' | 'Cancelado' | 'Na Loja';
  employeeId?: string; // Assigned employee
}


export enum View {
  Dashboard,
  Clients,
  Pets,
  Employees,
  Inventory,
  Finance,
  Services,
  Atendimento,
  WorkInProgress,
  Sales,
  Gestao,
  ServiceHistory,
  Packages,
  Calendario,
}
