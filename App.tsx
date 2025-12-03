
import React, { useState, useEffect, useMemo, useRef } from 'react';
import Sidebar from './components/Sidebar';
import { View, Client, Pet, Product, Service, Procedure, Sale, ServiceOrder, Expense, MonthlyPackage, NewPet, Appointment, VaccinationRecord, UploadedFile, ExtraServiceRecord, SaleItem, PetHealthInfo, PolyvalentVaccine, Employee } from './types';
import ClientForm from './components/ClientForm';
import ProductForm from './components/ProductForm';
import Modal from './components/Modal';
import { generatePetCareTips } from './services/geminiService';
import SparklesIcon from './components/icons/SparklesIcon';
import ServiceForm from './components/ServiceForm';
import ProcedureForm from './components/ProcedureForm';
import ServiceOrderForm from './components/ServiceOrderForm';
import PetDetailForm from './components/PetDetailForm';
import PetIdCard from './components/PetIdCard';
import ExpenseForm from './components/ExpenseForm';
import MonthlyPackageForm from './components/MonthlyPackageForm';
import BiweeklyPackageForm from './components/BiweeklyPackageForm';
import PackageDetailModal from './components/PackageDetailModal';
import AppointmentForm from './components/AppointmentForm';
import EmployeeForm from './components/EmployeeForm';
import ScannerModal from './components/ScannerModal';
import PetSelectionSearch from './components/PetSelectionSearch';
import ServiceOrderEditModal from './components/ServiceOrderEditModal';
import Notification from './components/Notification';
import Login from './components/Login';
import ConfirmationModal from './components/ConfirmationModal';
import { GoogleGenAI } from "@google/genai";


// Mock Data
const initialClients: Client[] = [
    { id: '1', name: 'João Silva', phone: '11 99999-8888', email: 'joao.silva@example.com', address: 'Rua das Flores, 123', cpf: '123.456.789-00' },
    { id: '2', name: 'Maria Oliveira', phone: '21 98765-4321', email: 'maria.o@example.com', address: 'Avenida Principal, 456', cpf: '098.765.432-11' },
];
const initialPets: Pet[] = [
    { id: 'p1', rg: 'PET-84631', name: 'Rex', species: 'Canina', breed: 'Golden Retriever', color: 'Dourado', birthDate: '2020-05-10', ownerId: '1', age: '4 anos', size: 'Grande', sex: 'Macho', photo: 'https://images.unsplash.com/photo-1591160690555-5debfba289f0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=60', diseaseHistory: 'Alergia a pulgas.' },
    { id: 'p2', rg: 'PET-95175', name: 'Mimi', species: 'Felina', breed: 'Siamês', color: 'Bicolor', birthDate: '2021-01-15', ownerId: '2', age: '3 anos', size: 'Pequeno', sex: 'Fêmea', photo: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=60' },
    { id: 'p3', rg: 'PET-35795', name: 'Bolinha', species: 'Canina', breed: 'Poodle', color: 'Branco', birthDate: '2022-03-20', ownerId: '1', age: '2 anos', size: 'Médio', sex: 'Macho', photo: 'https://images.unsplash.com/photo-1587764379873-9781618282e0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=60' },
];
const initialEmployees: Employee[] = [
    { id: 'emp1', name: 'Carlos Souza', role: 'Tosador', phone: '11 91234-5678', color: '#ef4444' }, // Red
    { id: 'emp2', name: 'Ana Paula', role: 'Banhista', phone: '11 98765-4321', color: '#3b82f6' }, // Blue
];
const initialProducts: Product[] = [
    { id: 'prod1', name: 'Ração Premium', description: 'Ração para cães adultos.', price: 150.00, quantityInStock: 50, sku: 'RP001' },
    { id: 'prod2', name: 'Arranhador para Gatos', description: 'Arranhador de sisal.', price: 80.00, quantityInStock: 25, sku: 'AG002' },
];
const initialServices: Service[] = [
    { id: 'serv1', name: 'Banho e Tosa', description: 'Banho completo e tosa higiênica.', price: 75.00 },
    { id: 'serv2', name: 'Consulta Veterinária', description: 'Consulta de rotina.', price: 120.00 },
    { id: 'serv3', name: 'Aplicação de Vacina', description: 'Aplicação de vacina V10/V4.', price: 90.00 },
];
const initialProcedures: Procedure[] = [
    { id: 'proc1', petId: 'p1', serviceId: 'serv1', date: '2023-10-15', notes: 'Tudo certo.', cost: 75.00 },
];
const initialSales: Sale[] = [
    { id: 'sale1', date: '2023-10-15', clientId: '1', petId: 'p1', paymentMethod: 'cartao_credito', total: 225.00, items: [
        { id: 'serv1', name: 'Banho e Tosa', quantity: 1, unitPrice: 75.00, type: 'service' },
        { id: 'prod1', name: 'Ração Premium', quantity: 1, unitPrice: 150.00, type: 'product' },
    ]},
    { id: 'sale2', date: '2023-10-16', clientId: '2', petId: 'p2', paymentMethod: 'pix', total: 200.00, items: [
        { id: 'serv2', name: 'Consulta Veterinária', quantity: 1, unitPrice: 120.00, type: 'service' },
        { id: 'prod2', name: 'Arranhador para Gatos', quantity: 1, unitPrice: 80.00, type: 'product' },
    ]},
];
const initialExpenses: Expense[] = [
    { id: 'exp1', date: '2023-10-01', description: 'Aluguel', amount: 1200.00, category: 'Fixo' },
    { id: 'exp2', date: '2023-10-05', description: 'Compra de Shampoos', amount: 350.00, category: 'Produtos' },
];

const initialMonthlyPackages: MonthlyPackage[] = [
    { id: 'mp1', petId: 'p1', value: 280, paymentDay: '10', firstBathPaid: 'sim', status: 'ativo', actualPaymentDate: '2024-07-02', paymentMethod: 'cartao_credito', additionalServices: { desembolo: { active: false }, tosa: { active: true, date: '2024-07-16' } }, taxiDog: 'nao', vaccination: 'em_dia', dewormed: 'sim', parasiteControl: 'em_dia', weekDay: 'ter', scheduleTime: '10:00', bath1: '2024-07-02', bath2: '2024-07-09', bath3: '2024-07-16', bath4: '2024-07-23', renewalDate: '2024-08-02', contractDate: '2024-07-01' },
    { id: 'mp2', petId: 'p3', value: 250, paymentDay: '15', firstBathPaid: 'sim', status: 'ativo', actualPaymentDate: '2024-07-04', paymentMethod: 'pix', additionalServices: { desembolo: { active: true, date: '2024-07-11' }, tosa: { active: false } }, taxiDog: 'sim', vaccination: 'em_dia', dewormed: 'sim', parasiteControl: 'em_dia', weekDay: 'qui', scheduleTime: '14:00', bath1: '2024-07-04', bath2: '2024-07-11', bath3: '2024-07-18', bath4: '2024-07-25', renewalDate: '2024-08-04', contractDate: '2024-07-01' }
];

const initialBiweeklyPackages: MonthlyPackage[] = [
    { id: 'bp1', petId: 'p2', value: 150, paymentDay: '05', firstBathPaid: 'sim', status: 'ativo', actualPaymentDate: '2024-07-05', paymentMethod: 'dinheiro', additionalServices: { desembolo: { active: false }, tosa: { active: false } }, taxiDog: 'nao', vaccination: 'em_dia', dewormed: 'sim', parasiteControl: 'em_dia', weekDay: 'sex', scheduleTime: '09:00', bath1: '2024-07-05', bath2: '2024-07-19', bath3: '', bath4: '', renewalDate: '2024-08-05', contractDate: '2024-07-01' }
];

const SYSTEM_CLIENT_ID = 'sys_unknown_client';
const SYSTEM_PET_ID = 'sys_unknown_pet';

const formatCurrency = (value: number | string) => {
    const numericValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numericValue)) {
        return '';
    }
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(numericValue);
};

const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
        // Create date object, replace hyphens to avoid timezone issues in some browsers
        const date = new Date(dateString.replace(/-/g, '/'));
        if (isNaN(date.getTime())) return 'Data Inválida';
        return date.toLocaleDateString('pt-BR');
    } catch {
        return 'Erro Data';
    }
};

// Reusable UI Components
interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  onClick?: () => void;
  isCurrency?: boolean;
}
const StatCard: React.FC<StatCardProps> = ({ title, value, icon, onClick, isCurrency = true }) => (
  <div onClick={onClick} className={`bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm flex items-center transition-all duration-300 ${onClick ? 'cursor-pointer hover:shadow-lg hover:-translate-y-1' : ''}`}>
    <div className="bg-primary/10 text-primary p-4 rounded-full">{icon}</div>
    <div className="ml-4">
      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{title}</p>
      <p className="text-2xl font-bold text-dark dark:text-light">{isCurrency && typeof value === 'number' ? formatCurrency(value) : value}</p>
    </div>
  </div>
);

interface SectionProps {
  title: string;
  children: React.ReactNode;
  button?: React.ReactNode;
}
const Section: React.FC<SectionProps> = ({ title, children, button }) => (
    <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-dark dark:text-light">{title}</h2>
            {button}
        </div>
        {children}
    </div>
);

interface TableProps {
  headers: string[];
  children: React.ReactNode;
}
const Table: React.FC<TableProps> = ({ headers, children }) => (
    <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-slate-50 dark:bg-slate-800/60 dark:text-gray-400">
                <tr>
                    {headers.map(h => <th key={h} scope="col" className="px-6 py-4 font-semibold">{h}</th>)}
                </tr>
            </thead>
            <tbody>
                {children}
            </tbody>
        </table>
    </div>
);

interface BarChartDataPoint {
    label: string;
    value: number;
}
interface BarChartProps {
    data: BarChartDataPoint[];
    title: string;
}
const BarChart: React.FC<BarChartProps> = ({ data, title }) => {
    const maxValue = Math.max(...data.map(d => d.value), 1);
    return (
        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm">
            <h3 className="font-semibold text-center mb-4 dark:text-light">{title}</h3>
            <div className="flex justify-around items-end h-48 space-x-2">
                {data.map(d => (
                    <div key={d.label} className="flex flex-col items-center flex-1">
                        <div 
                            className="w-full bg-primary hover:opacity-90 transition-opacity rounded-t-md"
                            style={{ height: `${(d.value / maxValue) * 100}%` }}
                            title={formatCurrency(d.value)}
                        ></div>
                        <span className="text-xs mt-2 dark:text-gray-400 text-center">{d.label}</span>
                    </div>
                ))}
            </div>
        </div>
    )
};

// ICONS
const EditIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>;
const DeleteIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;
const HistoryIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M1 4v6h6"></path><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>;
const IdCardIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="15" x2="9" y2="15"/><line x1="15" y1="15" x2="15" y2="15"/></svg>;
const CheckCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;
const ClockIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
const MoneyIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 2v20M5 10s2.5-1.5 7-1.5 7 1.5 7 1.5M5 14s2.5 1.5 7 1.5 7-1.5 7-1.5"/></svg>;
const PetIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M14.5 7.5a2.5 2.5 0 0 1 5 0v0a2.5 2.5 0 0 1-5 0v0Z"></path><path d="M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1"></path><path d="M12 18H5"></path><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z"></path><path d="m18 13 2 2"></path><path d="m18 7 2-2"></path></svg>;
const PlusIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const ChevronLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="15 18 9 12 15 6"></polyline></svg>;
const ChevronRightIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="9 18 15 12 9 6"></polyline></svg>;
const TaxiIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 17s-1-2-2-2H5c-1 0-2 2-2 2v2h18v-2Z"/><path d="M19 17V5c0-1.1-.9-2-2-2H7c-1.1 0-2 .9-2 2v12"/><path d="M12 17v-4h4"/><circle cx="6.5" cy="19.5" r="2.5"/><circle cx="17.5" cy="19.5" r="2.5"/></svg>;
const ReceptionIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M2 7h20v10H2z"/><path d="M12 12a3 3 0 1 0-3-3"/><path d="M12 12h8"/><path d="M6 12H4"/></svg>;
const BathIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 10H3v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9Z"/><path d="M7 10V6a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v4"/><path d="M5 10a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2"/><path d="M19 10a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2"/></svg>;
const ScissorsIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="6" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><line x1="20" y1="4" x2="8.12" y2="15.88"></line><line x1="14.47" y1="14.48" x2="20" y2="20"></line><line x1="8.12" y1="8.12" x2="12" y2="12"></line></svg>;
const StoreIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M18 6H6a4 4 0 0 0-4 4v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a4 4 0 0 0-4-4z"/><path d="M2 14v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4"/><path d="M12 14v6"/><path d="M6 6V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"/></svg>;
const Share2Icon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>;
const WhatsAppIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="currentColor" {...props}><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.487 5.235 3.487 8.413C24 18.661 18.664 24 .107 24h.003l-1.687-6.163h.004c.002 0 .004 0 .005 0l-.013.046zM12 21.803c1.765 0 3.488-.693 4.739-1.94l.235-.237-1.123 4.096 4.221-1.18-.24-.236a8.3 8.3 0 0 0 1.939-4.74c.003-4.637-3.759-8.399-8.398-8.399a8.31 8.31 0 0 0-6.115 2.748 8.31 8.31 0 0 0-2.46 5.858c-.002 2.124.78 4.135 2.231 5.66l.236.233-4.095 1.121 1.179-4.219.24.248c1.256 1.258 2.977 1.953 4.744 1.953h.001z"/></svg>;
const BarcodeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 6h2v12H3zM7 6h2v12H7zM11 6h2v12h-2zM15 6h1v12h-1zM19 6h2v12h-2z" /></svg>;
const CameraIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"></path><circle cx="12" cy="13" r="3"></circle></svg>;
const PackageIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v2"/><path d="m21 10-8.59 5.15a2 2 0 0 1-1.82 0L3 10"/><path d="M3 14v2a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16v-2"/></svg>;
const CartIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>;

interface StatusBadgeProps {
    status: Appointment['status'];
}
const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
    const statusMap: Record<string, string> = {
        'Aguardando': 'text-blue-800 bg-blue-100 dark:bg-blue-900 dark:text-blue-300',
        'No Canil': 'text-orange-800 bg-orange-100 dark:bg-orange-900 dark:text-orange-300',
        'Banho': 'text-cyan-800 bg-cyan-100 dark:bg-cyan-900 dark:text-cyan-300',
        'Secando': 'text-teal-800 bg-teal-100 dark:bg-teal-900 dark:text-teal-300',
        'Tosando': 'text-indigo-800 bg-indigo-100 dark:bg-indigo-900 dark:text-indigo-300',
        'Foto': 'text-pink-800 bg-pink-100 dark:bg-pink-900 dark:text-pink-300',
        'Pronto': 'text-green-800 bg-green-100 dark:bg-green-900 dark:text-green-300',
        'Finalizado': 'text-gray-800 bg-gray-200 dark:bg-gray-700 dark:text-gray-300',
        'Cancelado': 'text-red-800 bg-red-100 dark:bg-red-900 dark:text-red-300',
        'Na Loja': 'text-yellow-800 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300',
        'Concluído': 'text-green-800 bg-green-100 dark:bg-green-900 dark:text-green-300',
    };
    return <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusMap[status] || statusMap['Aguardando']}`}>{status}</span>;
};


// HOOKS
function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
}

// VIEWS & SUB-COMPONENTS

interface RegisterPackageBathDetails {
    desembolo: boolean;
    desemboloPrice: number;
    tosa: boolean;
    tosaPrice: number;
    taxiDog: boolean;
    taxiDogPrice: number;
    notes: string;
}

interface PetHealthInfoSaveData {
  healthInfo: PetHealthInfo;
  observations: string;
  uploadedFiles: UploadedFile[];
}

interface SalesViewProps {
    products: Product[];
    services: Service[];
    clients: Client[];
    pets: Pet[];
    onSaveSale: (sale: Omit<Sale, 'id'>) => void;
}

const SalesView: React.FC<SalesViewProps> = ({ products, services, clients, pets, onSaveSale }) => {
    const [cart, setCart] = useState<SaleItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedClientId, setSelectedClientId] = useState('');
    const [selectedPetId, setSelectedPetId] = useState('');
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<Sale['paymentMethod']>('dinheiro');
    const [isScannerOpen, setIsScannerOpen] = useState(false);

    const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase()));
    const filteredServices = services.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const addToCart = (item: Product | Service, type: 'product' | 'service') => {
        if (type === 'product') {
            const product = item as Product;
            if (product.quantityInStock <= 0) {
                alert('Produto fora de estoque!');
                return;
            }
            const existingItem = cart.find(i => i.id === product.id && i.type === 'product');
            if (existingItem && existingItem.quantity >= product.quantityInStock) {
                alert('Quantidade solicitada excede o estoque!');
                return;
            }
        }

        setCart(prev => {
            const existing = prev.find(i => i.id === item.id && i.type === type);
            if (existing) {
                return prev.map(i => i.id === item.id && i.type === type ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { id: item.id, name: item.name, quantity: 1, unitPrice: item.price, type }];
        });
    };

    const removeFromCart = (index: number) => {
        setCart(prev => prev.filter((_, i) => i !== index));
    };

    const updateQuantity = (index: number, delta: number) => {
        setCart(prev => {
            return prev.map((item, i) => {
                if (i === index) {
                    const newQty = Math.max(1, item.quantity + delta);
                    if (item.type === 'product') {
                        const product = products.find(p => p.id === item.id);
                        if (product && newQty > product.quantityInStock) {
                            alert('Estoque insuficiente!');
                            return item;
                        }
                    }
                    return { ...item, quantity: newQty };
                }
                return item;
            });
        });
    };

    const total = cart.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);

    const handleQuickSale = () => {
        setSelectedClientId(SYSTEM_CLIENT_ID);
        setSelectedPetId(SYSTEM_PET_ID);
    };

    const handleCheckout = () => {
        if (cart.length === 0) {
            alert('Carrinho vazio!');
            return;
        }
        if (!selectedClientId) {
            alert('Selecione um cliente ou use Venda Rápida.');
            return;
        }
        setIsPaymentModalOpen(true);
    };

    const confirmSale = () => {
        onSaveSale({
            date: new Date().toISOString().split('T')[0],
            clientId: selectedClientId,
            petId: selectedPetId || SYSTEM_PET_ID,
            items: cart,
            total: total,
            paymentMethod: paymentMethod
        });
        setCart([]);
        setSelectedClientId('');
        setSelectedPetId('');
        setIsPaymentModalOpen(false);
    };

    const handleScan = (code: string) => {
        const product = products.find(p => p.sku === code);
        if (product) {
            addToCart(product, 'product');
        } else {
            alert('Produto não encontrado com este código.');
        }
        setIsScannerOpen(false);
    }

    return (
        <div className="flex flex-col lg:flex-row h-[calc(100vh-100px)] gap-6">
            {/* Left: Catalog */}
            <div className="flex-1 bg-white dark:bg-dark-card rounded-xl shadow-sm p-6 overflow-hidden flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-dark dark:text-light">Catálogo</h2>
                    <div className="flex gap-2 w-full max-w-md">
                        <input 
                            type="text" 
                            placeholder="Buscar produto ou serviço..." 
                            className="flex-1 px-4 py-2 border dark:border-dark-border rounded-lg bg-light dark:bg-dark-bg"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                        <button onClick={() => setIsScannerOpen(true)} className="p-2 bg-primary text-white rounded-lg hover:bg-primary/90" title="Ler Código de Barras">
                            <BarcodeIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredProducts.map(p => (
                            <div key={p.id} className="border dark:border-dark-border rounded-lg p-4 flex flex-col justify-between hover:shadow-md transition-shadow">
                                <div>
                                    <h3 className="font-semibold text-dark dark:text-light">{p.name}</h3>
                                    <p className="text-sm text-gray-500">{p.description}</p>
                                    <p className="text-xs text-gray-400 mt-1">Estoque: {p.quantityInStock}</p>
                                </div>
                                <div className="mt-4 flex justify-between items-center">
                                    <span className="font-bold text-lg">{formatCurrency(p.price)}</span>
                                    <button 
                                        onClick={() => addToCart(p, 'product')} 
                                        disabled={p.quantityInStock <= 0}
                                        className="px-3 py-1 bg-secondary text-white rounded hover:bg-secondary/90 disabled:bg-gray-300 disabled:cursor-not-allowed"
                                    >
                                        Adicionar
                                    </button>
                                </div>
                            </div>
                        ))}
                        {filteredServices.map(s => (
                            <div key={s.id} className="border dark:border-dark-border rounded-lg p-4 flex flex-col justify-between hover:shadow-md transition-shadow bg-blue-50 dark:bg-blue-900/10">
                                <div>
                                    <h3 className="font-semibold text-dark dark:text-light">{s.name}</h3>
                                    <p className="text-sm text-gray-500">{s.description}</p>
                                </div>
                                <div className="mt-4 flex justify-between items-center">
                                    <span className="font-bold text-lg">{formatCurrency(s.price)}</span>
                                    <button onClick={() => addToCart(s, 'service')} className="px-3 py-1 bg-secondary text-white rounded hover:bg-secondary/90">
                                        Adicionar
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right: Cart */}
            <div className="w-full lg:w-96 bg-white dark:bg-dark-card rounded-xl shadow-sm p-6 flex flex-col h-full">
                <h2 className="text-xl font-bold text-dark dark:text-light mb-4">Nova Venda</h2>
                
                {/* Client Selection */}
                <div className="space-y-3 mb-4">
                    <button onClick={handleQuickSale} className="w-full py-2 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 rounded-lg font-medium hover:bg-green-200 transition-colors">
                        Venda Rápida / Balcão
                    </button>
                    <div className="relative">
                        <select 
                            value={selectedClientId} 
                            onChange={e => setSelectedClientId(e.target.value)} 
                            className="w-full px-3 py-2 border dark:border-dark-border rounded-lg bg-light dark:bg-dark-bg"
                        >
                            <option value="">Selecione o Cliente...</option>
                            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    {selectedClientId && selectedClientId !== SYSTEM_CLIENT_ID && (
                        <div className="relative">
                            <select 
                                value={selectedPetId} 
                                onChange={e => setSelectedPetId(e.target.value)} 
                                className="w-full px-3 py-2 border dark:border-dark-border rounded-lg bg-light dark:bg-dark-bg"
                            >
                                <option value="">Selecione o Pet (Opcional)...</option>
                                {pets.filter(p => p.ownerId === selectedClientId).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                    )}
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto custom-scrollbar border-t border-b dark:border-dark-border py-2 mb-4 space-y-2">
                    {cart.length === 0 ? (
                        <p className="text-center text-gray-500 py-4">Carrinho vazio</p>
                    ) : (
                        cart.map((item, index) => (
                            <div key={index} className="flex justify-between items-center p-2 hover:bg-gray-50 dark:hover:bg-dark-bg rounded">
                                <div className="flex-1">
                                    <p className="font-medium text-sm text-dark dark:text-light">{item.name}</p>
                                    <p className="text-xs text-gray-500">{formatCurrency(item.unitPrice)} un.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => updateQuantity(index, -1)} className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center">-</button>
                                    <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                                    <button onClick={() => updateQuantity(index, 1)} className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center">+</button>
                                </div>
                                <div className="ml-3 text-right">
                                    <p className="font-bold text-sm">{formatCurrency(item.unitPrice * item.quantity)}</p>
                                    <button onClick={() => removeFromCart(index)} className="text-xs text-red-500 hover:underline">Remover</button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Total & Checkout */}
                <div className="mt-auto">
                    <div className="flex justify-between items-center mb-4 text-xl font-bold">
                        <span>Total:</span>
                        <span>{formatCurrency(total)}</span>
                    </div>
                    <button 
                        onClick={handleCheckout} 
                        disabled={cart.length === 0}
                        className="w-full py-3 bg-primary text-white rounded-lg font-bold hover:bg-primary/90 transition-colors shadow-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                        Finalizar Venda
                    </button>
                </div>
            </div>

            {/* Payment Modal */}
            <Modal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} title="Finalizar Venda" size="sm">
                <div className="space-y-4">
                    <p className="text-center text-gray-600 dark:text-gray-300">Valor Total: <span className="font-bold text-dark dark:text-light text-lg">{formatCurrency(total)}</span></p>
                    <div>
                        <label className="block text-sm font-medium mb-2">Forma de Pagamento</label>
                        <div className="grid grid-cols-2 gap-2">
                            <button onClick={() => setPaymentMethod('dinheiro')} className={`p-2 border rounded ${paymentMethod === 'dinheiro' ? 'bg-primary/10 border-primary text-primary' : 'border-gray-300'}`}>Dinheiro</button>
                            <button onClick={() => setPaymentMethod('cartao_credito')} className={`p-2 border rounded ${paymentMethod === 'cartao_credito' ? 'bg-primary/10 border-primary text-primary' : 'border-gray-300'}`}>Crédito</button>
                            <button onClick={() => setPaymentMethod('cartao_debito')} className={`p-2 border rounded ${paymentMethod === 'cartao_debito' ? 'bg-primary/10 border-primary text-primary' : 'border-gray-300'}`}>Débito</button>
                            <button onClick={() => setPaymentMethod('pix')} className={`p-2 border rounded ${paymentMethod === 'pix' ? 'bg-primary/10 border-primary text-primary' : 'border-gray-300'}`}>Pix</button>
                        </div>
                    </div>
                    <button onClick={confirmSale} className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold mt-4">Confirmar Pagamento</button>
                </div>
            </Modal>

            <ScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} onScan={handleScan} />
        </div>
    );
};

interface DashboardViewProps {
    appointments: Appointment[];
    pets: Pet[];
    clients: Client[];
    openAppointmentModal: () => void;
    onEdit: (appt: Appointment) => void;
    onDelete: (id: string) => void;
    onPetClick: (pet: Pet) => void;
}
const DashboardView: React.FC<DashboardViewProps> = ({ appointments, pets, clients, openAppointmentModal, onEdit, onDelete, onPetClick }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [searchTerm, setSearchTerm] = useState('');

    const startOfWeek = useMemo(() => {
        const date = new Date(currentDate);
        const day = date.getDay();
        const diff = date.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
        return new Date(date.setDate(diff));
    }, [currentDate]);

    const endOfWeek = useMemo(() => {
        const date = new Date(startOfWeek);
        date.setDate(date.getDate() + 6);
        return date;
    }, [startOfWeek]);

    const weekAppointments = useMemo(() => {
        return appointments.filter(a => {
            const apptDate = new Date(a.date.replace(/-/g, '/'));
            return apptDate >= startOfWeek && apptDate <= endOfWeek && a.status !== 'Cancelado';
        });
    }, [appointments, startOfWeek, endOfWeek]);

    const handlePrevWeek = () => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(newDate.getDate() - 7);
            return newDate;
        });
    };

    const handleNextWeek = () => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(newDate.getDate() + 7);
            return newDate;
        });
    };

    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const weekDaysForPanel = ['Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    interface DayStats {
      total: number;
      receptionBaths: number;
      taxiBaths: number;
      receptionGrooms: number;
      taxiGrooms: number;
      dateStr: string;
    }

    const statsByDay = useMemo(() => {
        const groupedByDayName: Record<string, Appointment[]> = {};
        const datesByDayName: Record<string, string> = {};

        // Generate date map
        weekDays.forEach((day, index) => {
            const date = new Date(startOfWeek);
            date.setDate(date.getDate() + index);
            datesByDayName[day] = date.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'});
        });

        weekAppointments.forEach(appt => {
            const dayIndex = new Date(appt.date.replace(/-/g, '/')).getDay();
            const dayName = weekDays[dayIndex];
            if (!groupedByDayName[dayName]) {
                groupedByDayName[dayName] = [];
            }
            groupedByDayName[dayName].push(appt);
        });
        
        const stats: Record<string, DayStats> = {};
        weekDaysForPanel.forEach(dayName => {
            const dayAppointments = groupedByDayName[dayName] || [];
            const dayStats: DayStats = {
                total: dayAppointments.length,
                receptionBaths: 0,
                taxiBaths: 0,
                receptionGrooms: 0,
                taxiGrooms: 0,
                dateStr: datesByDayName[dayName]
            };

            dayAppointments.forEach(appt => {
                const isBath = appt.services.some(s => s.toLowerCase().includes('banho'));
                const isGroom = appt.services.some(s => s.toLowerCase().includes('tosa'));

                if (isBath) {
                    if (appt.origin === 'Recepção') dayStats.receptionBaths++;
                    else dayStats.taxiBaths++;
                }
                if (isGroom) {
                    if (appt.origin === 'Recepção') dayStats.receptionGrooms++;
                    else dayStats.taxiGrooms++;
                }
            });
            stats[dayName] = dayStats;
        });
        return stats;
    }, [weekAppointments, startOfWeek]);
    
    const todayString = new Date().toISOString().split('T')[0];
    const todayAppointments = useMemo(() => appointments.filter(a => a.date === todayString), [appointments, todayString]);
    
    const petsInShop = useMemo(() => todayAppointments.filter(a => ['No Canil', 'Banho', 'Secando', 'Tosando', 'Foto'].includes(a.status)), [todayAppointments]);
    const petsYetToArrive = useMemo(() => todayAppointments.filter(a => a.status === 'Aguardando'), [todayAppointments]);
    
    const filteredWeekAppointments = useMemo(() => {
        let result = weekAppointments;
        
        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            result = result.filter(appt => {
                const pet = pets.find(p => p.id === appt.petId);
                const client = clients.find(c => c.id === appt.clientId);
                return (pet?.name.toLowerCase().includes(lowerSearch) ||
                        pet?.rg.toLowerCase().includes(lowerSearch) ||
                        client?.name.toLowerCase().includes(lowerSearch));
            });
        }

        // Sort by Date then Time
        return result.sort((a, b) => {
            if (a.date !== b.date) return a.date.localeCompare(b.date);
            return a.time.localeCompare(b.time);
        });
    }, [weekAppointments, searchTerm, pets, clients]);

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-dark dark:text-light">Dashboard</h1>
                 <button onClick={openAppointmentModal} className="flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md">
                    <PlusIcon className="w-5 h-5 mr-2" />
                    Novo Agendamento
                </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                 {/* Weekly Schedule Panel */}
                <div className="lg:col-span-3 bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <button onClick={handlePrevWeek} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-dark-bg"><ChevronLeftIcon /></button>
                        <h2 className="text-xl font-semibold text-dark dark:text-light text-center">
                            Agenda da Semana <br/> <span className="text-sm font-normal">{startOfWeek.toLocaleDateString('pt-BR')} - {endOfWeek.toLocaleDateString('pt-BR')}</span>
                        </h2>
                        <button onClick={handleNextWeek} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-dark-bg"><ChevronRightIcon /></button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
                        {weekDaysForPanel.map(day => {
                            const stats = statsByDay[day] || { total: 0, receptionBaths: 0, taxiBaths: 0, receptionGrooms: 0, taxiGrooms: 0, dateStr: '' };
                            return (
                                <div key={day} className="bg-slate-50 dark:bg-dark-bg rounded-lg p-4 flex flex-col">
                                    <h3 className="font-bold text-center text-dark dark:text-light mb-1">{day.toUpperCase()}</h3>
                                    <span className="text-xs text-center text-gray-500 mb-2">{stats.dateStr}</span>
                                    <div className="text-center mb-3">
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                                        <p className="text-3xl font-bold text-primary">{stats.total}</p>
                                    </div>
                                    <div className="border-t dark:border-dark-border pt-3 space-y-3 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="flex items-center"><BathIcon className="w-4 h-4 mr-2 text-secondary"/> Banho</span>
                                            <span className="font-semibold text-right">
                                                {stats.receptionBaths} <span className="font-normal text-gray-500">R</span> / {stats.taxiBaths} <span className="font-normal text-gray-500">T</span>
                                            </span>
                                        </div>
                                         <div className="flex items-center justify-between">
                                            <span className="flex items-center"><ScissorsIcon className="w-4 h-4 mr-2 text-accent"/> Tosa</span>
                                            <span className="font-semibold text-right">
                                                {stats.receptionGrooms} <span className="font-normal text-gray-500">R</span> / {stats.taxiGrooms} <span className="font-normal text-gray-500">T</span>
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
                
                 {/* Today's Status Panel */}
                <div className="lg:col-span-1 bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm flex flex-col space-y-6">
                     <h2 className="text-xl font-semibold text-dark dark:text-light text-center">Status de Hoje</h2>
                     <div className="text-center flex-1 flex flex-col justify-center items-center">
                        <StoreIcon className="w-10 h-10 text-primary mb-2"/>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Pets na Loja</p>
                        <p className="text-6xl font-bold text-dark dark:text-light">{petsInShop.length}</p>
                     </div>
                     <div className="border-t dark:border-dark-border"></div>
                     <div className="text-center flex-1 flex flex-col justify-center items-center">
                        <ClockIcon className="w-10 h-10 text-secondary mb-2"/>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Aguardando Chegada</p>
                        <p className="text-6xl font-bold text-dark dark:text-light">{petsYetToArrive.length}</p>
                     </div>
                </div>
            </div>
            
             {/* Weekly Appointments List */}
            <Section title="Agendamentos da Semana">
                <div className="mb-4">
                    <input 
                        type="text"
                        placeholder="Buscar por nome do pet, RG ou responsável..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border dark:border-dark-border rounded-lg bg-light dark:bg-dark-bg"
                    />
                </div>
                <Table headers={['Data', 'Dia', 'Pet / RG', 'Responsável', 'Horário', 'Origem', 'Serviços', 'Status', 'Ações']}>
                    {filteredWeekAppointments.map(appt => {
                        const pet = pets.find(p => p.id === appt.petId);
                        const client = clients.find(c => c.id === appt.clientId);
                        const dateObj = new Date(appt.date.replace(/-/g, '/'));
                        const dateStr = dateObj.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'});
                        const dayStr = dateObj.toLocaleDateString('pt-BR', {weekday: 'short'});
                        
                        return (
                            <tr key={appt.id} className="bg-white dark:bg-dark-card border-b dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-bg/50">
                                <td className="px-6 py-4 whitespace-nowrap">{dateStr}</td>
                                <td className="px-6 py-4 uppercase">{dayStr}</td>
                                <td className="px-6 py-4 font-medium text-dark dark:text-light">
                                    <button onClick={() => pet && onPetClick(pet)} className="text-left hover:text-primary transition-colors">
                                        <div>{pet?.name || 'N/A'}</div>
                                        <div className="text-xs text-gray-500">{pet?.rg || 'N/A'}</div>
                                    </button>
                                </td>
                                <td className="px-6 py-4">{client?.name || 'N/A'}</td>
                                <td className="px-6 py-4">{appt.time}</td>
                                <td className="px-6 py-4">
                                  <span className='flex items-center gap-2'>
                                    {appt.origin === 'Táxi' ? <TaxiIcon className="w-5 h-5 text-secondary" /> : <ReceptionIcon className="w-5 h-5 text-primary" />}
                                    {appt.origin}
                                  </span>
                                </td>
                                <td className="px-6 py-4">{appt.services.join(', ')}</td>
                                <td className="px-6 py-4">
                                    <StatusBadge status={appt.status} />
                                </td>
                                <td className="px-6 py-4 flex space-x-2">
                                    <button onClick={() => onEdit(appt)} className="text-blue-500 hover:text-blue-700" title="Editar"><EditIcon className="w-4 h-4" /></button>
                                    <button onClick={() => onDelete(appt.id)} className="text-red-500 hover:text-red-700" title="Excluir"><DeleteIcon className="w-4 h-4" /></button>
                                </td>
                            </tr>
                        );
                    })}
                </Table>
                 {filteredWeekAppointments.length === 0 && (
                    <p className="text-center text-gray-500 py-4">Nenhum agendamento encontrado para esta semana.</p>
                )}
            </Section>
        </div>
    );
};

interface EmployeesViewProps {
    employees: Employee[];
    onEdit: (employee: Employee) => void;
    onDelete: (employeeId: string) => void;
    onAdd: () => void;
}
const EmployeesView: React.FC<EmployeesViewProps> = ({ employees, onEdit, onDelete, onAdd }) => (
    <div className="space-y-6">
        <Section
        title="Funcionários"
        button={
            <button onClick={onAdd} className="flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md">
                <PlusIcon className="w-5 h-5 mr-2" />
                Novo Funcionário
            </button>
        }
        >
        <Table headers={['Nome', 'Função', 'Telefone', 'Cor', 'Ações']}>
            {employees.map(emp => (
                <tr key={emp.id} className="bg-white dark:bg-dark-card border-b dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-bg/50">
                    <td className="px-6 py-4 font-medium text-dark dark:text-light">{emp.name}</td>
                    <td className="px-6 py-4">{emp.role}</td>
                    <td className="px-6 py-4">{emp.phone}</td>
                    <td className="px-6 py-4">
                        <div className="w-6 h-6 rounded-full border dark:border-dark-border" style={{ backgroundColor: emp.color || '#ccc' }}></div>
                    </td>
                    <td className="px-6 py-4 flex space-x-3">
                        <button onClick={() => onEdit(emp)} title="Editar" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"><EditIcon /></button>
                        <button onClick={() => onDelete(emp.id)} title="Excluir" className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"><DeleteIcon /></button>
                    </td>
                </tr>
            ))}
        </Table>
        </Section>
    </div>
);

interface ClientsViewProps {
    clients: Client[];
    onEdit: (client: Client) => void;
    onDelete: (clientId: string) => void;
    onAdd: () => void;
}
const ClientsView: React.FC<ClientsViewProps> = ({ clients, onEdit, onDelete, onAdd }) => (
    <div className="space-y-6">
        <Section
        title="Clientes"
        button={
            <button onClick={onAdd} className="flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md">
                <PlusIcon className="w-5 h-5 mr-2" />
                Novo Cliente
            </button>
        }
        >
        <Table headers={['Nome', 'Telefone', 'Email', 'CPF', 'Ações']}>
            {clients.map(client => (
                <tr key={client.id} className="bg-white dark:bg-dark-card border-b dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-bg/50">
                    <td className="px-6 py-4 font-medium text-dark dark:text-light">{client.name}</td>
                    <td className="px-6 py-4">{client.phone}</td>
                    <td className="px-6 py-4">{client.email}</td>
                    <td className="px-6 py-4">{client.cpf || 'N/A'}</td>
                    <td className="px-6 py-4 flex space-x-3">
                        <button onClick={() => onEdit(client)} title="Editar" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"><EditIcon /></button>
                        <button onClick={() => onDelete(client.id)} title="Excluir" className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"><DeleteIcon /></button>
                    </td>
                </tr>
            ))}
        </Table>
        </Section>
    </div>
);
  
interface PetsViewProps {
    pets: Pet[];
    clients: Client[];
    onHistory: (pet: Pet) => void;
    onEdit: (pet: Pet) => void;
    onDelete: (petId: string) => void;
    onAdd: () => void;
    onIdCard: (pet: Pet) => void;
}
const PetsView: React.FC<PetsViewProps> = ({ pets, clients, onHistory, onEdit, onDelete, onAdd, onIdCard }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const filteredPets = pets.filter(pet => {
      const owner = clients.find(c => c.id === pet.ownerId);
      const lowerSearch = searchTerm.toLowerCase();
      return pet.name.toLowerCase().includes(lowerSearch) ||
             pet.rg.toLowerCase().includes(lowerSearch) ||
             pet.breed.toLowerCase().includes(lowerSearch) ||
             (owner && owner.name.toLowerCase().includes(lowerSearch));
    });

    return (
      <div className="space-y-6">
        <Section
            title="Pets"
            button={
                <button onClick={onAdd} className="flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md">
                    <PlusIcon className="w-5 h-5 mr-2" />
                    Novo Pet
                </button>
            }
        >
            <div className="mb-4">
                <input 
                    type="text"
                    placeholder="Buscar por nome do pet, RG, raça ou nome do responsável..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 border dark:border-dark-border rounded-lg bg-light dark:bg-dark-bg"
                />
            </div>
            <Table headers={['Foto', 'Nome / RG', 'Espécie / Raça', 'Responsável', 'Ações']}>
                {filteredPets.map(pet => {
                    const owner = clients.find(c => c.id === pet.ownerId);
                    return (
                        <tr key={pet.id} className="bg-white dark:bg-dark-card border-b dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-bg/50">
                             <td className="px-6 py-4">
                                <img src={pet.photo || `https://ui-avatars.com/api/?name=${pet.name.charAt(0)}&background=random`} alt={pet.name} className="w-10 h-10 rounded-full object-cover" />
                             </td>
                            <td className="px-6 py-4 font-medium text-dark dark:text-light">
                                <button onClick={() => onHistory(pet)} className="text-left hover:text-primary transition-colors">
                                    <div>{pet.name}</div>
                                    <div className="text-xs text-gray-500">{pet.rg}</div>
                                </button>
                            </td>
                            <td className="px-6 py-4">{pet.species} / {pet.breed}</td>
                            <td className="px-6 py-4">{owner?.name || 'Não encontrado'}</td>
                            <td className="px-6 py-4 flex space-x-3">
                                <button onClick={() => onHistory(pet)} title="Histórico" className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300 transition-colors"><HistoryIcon /></button>
                                <button onClick={() => onIdCard(pet)} title="Emitir Carteirinha" className="text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300 transition-colors"><IdCardIcon /></button>
                                <button onClick={() => onEdit(pet)} title="Editar" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"><EditIcon /></button>
                                <button onClick={() => onDelete(pet.id)} title="Excluir" className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"><DeleteIcon /></button>
                            </td>
                        </tr>
                    )
                })}
            </Table>
        </Section>
      </div>
    );
};

interface InventoryViewProps {
    products: Product[];
    onEdit: (product: Product) => void;
    onDelete: (productId: string) => void;
    onAdd: () => void;
    onBarcodeScanned: (code: string) => void;
}
const InventoryView: React.FC<InventoryViewProps> = ({ products, onEdit, onDelete, onAdd, onBarcodeScanned }) => {
    const [isScanning, setIsScanning] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const startScanner = async () => {
        setIsScanning(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            console.error("Error accessing camera", err);
            alert("Não foi possível acessar a câmera.");
            setIsScanning(false);
        }
    };

    const stopScanner = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            const tracks = stream.getTracks();
            tracks.forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        setIsScanning(false);
    };

    const captureAndIdentify = async () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imageData = canvas.toDataURL('image/jpeg');
                
                // Use Gemini to read barcode
                const base64Data = imageData.split(',')[1];
                try {
                    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
                    const response = await ai.models.generateContent({
                        model: 'gemini-2.5-flash',
                        contents: [
                            {
                                inlineData: {
                                    mimeType: 'image/jpeg',
                                    data: base64Data
                                }
                            },
                            { text: "Read the barcode or numbers from this image. Return ONLY the numbers or text found, nothing else." }
                        ]
                    });
                    const text = response.text?.trim();
                    if (text) {
                        setSearchTerm(text);
                        onBarcodeScanned(text);
                        stopScanner();
                    } else {
                        alert("Não foi possível ler o código de barras. Tente novamente.");
                    }
                } catch (error) {
                    console.error("Gemini Error:", error);
                    alert("Erro ao processar imagem.");
                }
            }
        }
    };

    return (
    <div className="space-y-6">
       <Section
         title="Estoque de Produtos"
         button={
            <button onClick={onAdd} className="flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md">
                <PlusIcon className="w-5 h-5 mr-2" />
                Novo Produto
            </button>
         }
       >
         <div className="mb-4 flex gap-2">
             <div className="relative flex-grow">
                <input 
                    type="text" 
                    placeholder="Buscar por nome ou SKU..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 border dark:border-dark-border rounded-lg bg-light dark:bg-dark-bg"
                />
                <button 
                    onClick={startScanner}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-primary"
                    title="Escanear Código de Barras"
                >
                    <BarcodeIcon className="w-6 h-6"/>
                </button>
             </div>
         </div>

         <Table headers={['Nome', 'Preço', 'Estoque', 'SKU', 'Ações']}>
            {products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase())).map(product => (
                <tr key={product.id} className="bg-white dark:bg-dark-card border-b dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-bg/50">
                    <td className="px-6 py-4 font-medium text-dark dark:text-light">{product.name}</td>
                    <td className="px-6 py-4">{formatCurrency(product.price)}</td>
                    <td className="px-6 py-4">{product.quantityInStock}</td>
                    <td className="px-6 py-4">{product.sku}</td>
                    <td className="px-6 py-4 flex space-x-3">
                        <button onClick={() => onEdit(product)} title="Editar" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"><EditIcon /></button>
                        <button onClick={() => onDelete(product.id)} title="Excluir" className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"><DeleteIcon /></button>
                    </td>
                </tr>
            ))}
         </Table>
       </Section>

       {isScanning && (
           <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex flex-col items-center justify-center p-4">
               <div className="bg-white dark:bg-dark-card p-4 rounded-lg max-w-md w-full">
                   <h3 className="text-lg font-bold mb-2 text-center dark:text-light">Escanear Código</h3>
                   <div className="relative aspect-video bg-black rounded overflow-hidden mb-4">
                       <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
                       <canvas ref={canvasRef} className="hidden"></canvas>
                   </div>
                   <div className="flex justify-between gap-2">
                       <button onClick={stopScanner} className="flex-1 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300">Cancelar</button>
                       <button onClick={captureAndIdentify} className="flex-1 py-2 bg-primary text-white rounded hover:bg-primary/90">Capturar e Ler</button>
                   </div>
               </div>
           </div>
       )}
    </div>
    );
};

interface ServicesViewProps {
    services: Service[];
    onEdit: (service: Service) => void;
    onDelete: (serviceId: string) => void;
    onAdd: () => void;
}
const ServicesView: React.FC<ServicesViewProps> = ({ services, onEdit, onDelete, onAdd }) => (
    <div className="space-y-6">
      <Section
        title="Serviços Oferecidos"
        button={
          <button onClick={onAdd} className="flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md">
            <PlusIcon className="w-5 h-5 mr-2" />
            Novo Serviço
          </button>
        }
      >
        <Table headers={['Nome', 'Descrição', 'Preço', 'Ações']}>
          {services.map(service => (
            <tr key={service.id} className="bg-white dark:bg-dark-card border-b dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-bg/50">
              <td className="px-6 py-4 font-medium text-dark dark:text-light">{service.name}</td>
              <td className="px-6 py-4">{service.description}</td>
              <td className="px-6 py-4">{formatCurrency(service.price)}</td>
              <td className="px-6 py-4 flex space-x-3">
                <button onClick={() => onEdit(service)} title="Editar" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"><EditIcon /></button>
                <button onClick={() => onDelete(service.id)} title="Excluir" className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"><DeleteIcon /></button>
              </td>
            </tr>
          ))}
        </Table>
      </Section>
    </div>
);
  
interface FinanceViewProps {
    sales: Sale[];
    expenses: Expense[];
    clients: Client[];
    pets: Pet[];
    onAddExpense: () => void;
    onEditExpense: (expense: Expense) => void;
    onDeleteExpense: (expenseId: string) => void;
}
const FinanceView: React.FC<FinanceViewProps> = ({ sales, expenses, clients, pets, onAddExpense, onEditExpense, onDeleteExpense }) => {
    const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year' | 'custom'>('month');
    const [customDateRange, setCustomDateRange] = useState({
        start: new Date().toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
    });

    const { start, end } = useMemo(() => {
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

        if (period === 'day') return { start: startOfDay, end: endOfDay };
        if (period === 'week') {
            const day = now.getDay();
            const diff = now.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
            const start = new Date(now.setDate(diff));
            start.setHours(0,0,0,0);
            const end = new Date(start);
            end.setDate(start.getDate() + 6);
            end.setHours(23,59,59,999);
            return { start, end };
        }
        if (period === 'month') {
            const start = new Date(now.getFullYear(), now.getMonth(), 1);
            const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
            return { start, end };
        }
        if (period === 'year') {
            const start = new Date(now.getFullYear(), 0, 1);
            const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
            return { start, end };
        }
        if (period === 'custom') {
            const s = customDateRange.start ? new Date(customDateRange.start.replace(/-/g, '/')) : new Date(0);
            const e = customDateRange.end ? new Date(customDateRange.end.replace(/-/g, '/')) : new Date(8640000000000000);
            s.setHours(0,0,0,0);
            e.setHours(23,59,59,999);
            return { start: s, end: e };
        }
        return { start: new Date(0), end: new Date() };
    }, [period, customDateRange]);

    const filteredSales = useMemo(() => sales.filter(s => {
        const d = new Date(s.date.replace(/-/g, '/'));
        return d >= start && d <= end;
    }), [sales, start, end]);

    const filteredExpenses = useMemo(() => expenses.filter(e => {
        const d = new Date(e.date.replace(/-/g, '/'));
        return d >= start && d <= end;
    }), [expenses, start, end]);

    const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
    const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const netIncome = totalRevenue - totalExpenses;

    const salesByDay = filteredSales.reduce((acc, sale) => {
        const day = new Date(sale.date.replace(/-/g, '/')).toLocaleDateString('pt-BR');
        acc[day] = (acc[day] || 0) + sale.total;
        return acc;
    }, {} as Record<string, number>);

    // If viewing a year, group by month for the chart
    let chartData;
    if (period === 'year') {
        const salesByMonth = filteredSales.reduce((acc, sale) => {
            const month = new Date(sale.date.replace(/-/g, '/')).toLocaleDateString('pt-BR', { month: 'short' });
            acc[month] = (acc[month] || 0) + sale.total;
            return acc;
        }, {} as Record<string, number>);
        chartData = Object.entries(salesByMonth).map(([label, value]) => ({ label, value }));
    } else {
        chartData = Object.entries(salesByDay).map(([label, value]) => ({ label, value })).slice(-10); // Show last 10 entries if many days
    }
    
    return (
        <div className="space-y-8">
             <div className="flex justify-between items-center flex-wrap gap-4">
                <h1 className="text-3xl font-bold text-dark dark:text-light">Financeiro</h1>
                
                <div className="flex items-center space-x-2 p-1 bg-slate-100 dark:bg-dark-card rounded-lg overflow-x-auto">
                    {(['day', 'week', 'month', 'year'] as const).map(p => (
                        <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1 text-sm font-medium rounded-md transition-colors capitalize ${period === p ? 'bg-primary text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-dark-bg'}`}>
                            {p === 'day' ? 'Dia' : p === 'week' ? 'Semana' : p === 'month' ? 'Mês' : 'Ano'}
                        </button>
                    ))}
                    <div className="flex items-center ml-2 pl-2 border-l border-gray-300 dark:border-gray-600 space-x-2">
                        <span className="text-xs text-gray-500">Período:</span>
                        <input 
                            type="date" 
                            value={customDateRange.start} 
                            onChange={(e) => { setCustomDateRange(p => ({...p, start: e.target.value})); setPeriod('custom'); }}
                            className={`px-2 py-1 text-sm rounded-md border border-transparent focus:border-primary outline-none bg-transparent ${period === 'custom' ? 'text-primary font-bold' : 'text-gray-600 dark:text-gray-300'}`}
                        />
                        <span className="text-gray-400">-</span>
                        <input 
                            type="date" 
                            value={customDateRange.end} 
                            onChange={(e) => { setCustomDateRange(p => ({...p, end: e.target.value})); setPeriod('custom'); }}
                            className={`px-2 py-1 text-sm rounded-md border border-transparent focus:border-primary outline-none bg-transparent ${period === 'custom' ? 'text-primary font-bold' : 'text-gray-600 dark:text-gray-300'}`}
                        />
                    </div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Receita Total" value={totalRevenue} icon={<MoneyIcon className="w-7 h-7"/>} />
                <StatCard title="Despesas Totais" value={totalExpenses} icon={<MoneyIcon className="w-7 h-7"/>} />
                <StatCard title="Lucro Líquido" value={netIncome} icon={<MoneyIcon className="w-7 h-7"/>} />
             </div>
             
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Section title="Vendas no Período">
                    {filteredSales.length === 0 ? <p className="text-gray-500 text-center py-4">Nenhuma venda encontrada.</p> : (
                        <Table headers={['Data', 'Cliente', 'Pet', 'Total']}>
                            {[...filteredSales].reverse().map(sale => { // Show filtered list
                                const client = clients.find(c => c.id === sale.clientId);
                                const pet = pets.find(p => p.id === sale.petId);
                                return (
                                    <tr key={sale.id} className="bg-white dark:bg-dark-card border-b dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-bg/50">
                                        <td className="px-6 py-4">{formatDate(sale.date)}</td>
                                        <td className="px-6 py-4">{client?.name || 'N/A'}</td>
                                        <td className="px-6 py-4">{pet?.name || 'N/A'}</td>
                                        <td className="px-6 py-4">{formatCurrency(sale.total)}</td>
                                    </tr>
                                )
                            })}
                        </Table>
                    )}
                </Section>
                <Section 
                    title="Despesas no Período"
                    button={
                        <button onClick={onAddExpense} className="flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md">
                            <PlusIcon className="w-5 h-5 mr-2" />
                            Nova Despesa
                        </button>
                    }
                >
                    {filteredExpenses.length === 0 ? <p className="text-gray-500 text-center py-4">Nenhuma despesa encontrada.</p> : (
                        <Table headers={['Data', 'Descrição', 'Categoria', 'Valor', 'Ações']}>
                            {[...filteredExpenses].reverse().map(expense => (
                                <tr key={expense.id} className="bg-white dark:bg-dark-card border-b dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-bg/50">
                                    <td className="px-6 py-4">{formatDate(expense.date)}</td>
                                    <td className="px-6 py-4">{expense.description}</td>
                                    <td className="px-6 py-4">{expense.category}</td>
                                    <td className="px-6 py-4">{formatCurrency(expense.amount)}</td>
                                     <td className="px-6 py-4 flex space-x-3">
                                        <button onClick={() => onEditExpense(expense)} title="Editar" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"><EditIcon /></button>
                                        <button onClick={() => onDeleteExpense(expense.id)} title="Excluir" className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"><DeleteIcon /></button>
                                    </td>
                                </tr>
                            ))}
                        </Table>
                    )}
                </Section>
             </div>
             <BarChart data={chartData} title={`Vendas (${period === 'day' ? 'Hoje' : period === 'week' ? 'Esta Semana' : period === 'month' ? 'Este Mês' : period === 'year' ? 'Este Ano' : 'Período Personalizado'})`} />
        </div>
    );
};

interface AtendimentoViewProps {
    appointments: Appointment[];
    pets: Pet[];
    clients: Client[];
    serviceOrders?: ServiceOrder[]; // Added
    monthlyPackages?: MonthlyPackage[]; // Added
    biweeklyPackages?: MonthlyPackage[]; // Added
    onUpdateStatus: (appointmentId: string, status: Appointment['status']) => void;
    onNewAttendance: () => void;
    onPetClick: (pet: Pet) => void;
    onEditServiceOrder: (so: ServiceOrder) => void;
}
const AtendimentoView: React.FC<AtendimentoViewProps> = ({ appointments, pets, clients, serviceOrders, monthlyPackages, biweeklyPackages, onUpdateStatus, onNewAttendance, onPetClick, onEditServiceOrder }) => {
    const todayString = new Date().toISOString().split('T')[0];
    const todayAppointments = useMemo(() => 
        appointments
            .filter(a => a.date === todayString && a.status !== 'Finalizado')
            .sort((a, b) => a.time.localeCompare(b.time)), 
        [appointments, todayString]
    );

    const statusOptions: Appointment['status'][] = ['Aguardando', 'No Canil', 'Banho', 'Secando', 'Tosando', 'Foto', 'Pronto', 'Concluído', 'Finalizado', 'Cancelado', 'Na Loja'];

    const getServiceOrder = (appt: Appointment) => {
        // Try to find matching service order by petId and date
        return serviceOrders?.find(so => so.petId === appt.petId && so.date === appt.date);
    };

    const getPaymentStatus = (so?: ServiceOrder, pkg?: MonthlyPackage) => {
        if (pkg) {
            if (pkg.firstBathPaid === 'sim') return <span className="text-green-600 font-bold text-xs">Pago (Pacote)</span>;
            return <span className="text-red-600 font-bold text-xs">Pendente (Pacote)</span>;
        }
        if (so) {
            if (so.paidOnDelivery) return <span className="text-green-600 font-bold text-xs">Pago</span>;
            return <span className="text-red-600 font-bold text-xs">A Pagar</span>;
        }
        return <span className="text-gray-400 text-xs">?</span>;
    };

    const getBehaviorBadge = (behavior?: string) => {
        if (!behavior) return null;
        const colors = {
            'calmo': 'bg-green-100 text-green-800 border-green-200',
            'agitado': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'agressivo': 'bg-red-100 text-red-800 border-red-200'
        };
        return (
            <span className={`ml-2 text-[10px] px-2 py-0.5 rounded-full border uppercase font-bold ${colors[behavior as keyof typeof colors] || 'bg-gray-100'}`}>
                {behavior}
            </span>
        );
    };


    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-dark dark:text-light">Atendimento do Dia</h1>
                <button onClick={onNewAttendance} className="flex items-center px-4 py-2 bg-secondary text-white rounded-lg hover:bg-secondary/90 transition-colors shadow-sm hover:shadow-md">
                    <PlusIcon className="w-5 h-5 mr-2" />
                    Novo Atendimento
                </button>
            </div>
            <Section title="Fila de Atendimento">
                {todayAppointments.length === 0 ? (
                    <p className="text-center text-gray-500 py-6">Nenhum agendamento ativo para hoje.</p>
                ) : (
                    <div className="space-y-4">
                        {todayAppointments.map(appt => {
                            const pet = pets.find(p => p.id === appt.petId);
                            const client = clients.find(c => c.id === appt.clientId);
                            const so = getServiceOrder(appt);
                            
                            // Determine visual style based on package/type
                            let cardStyle = 'border-l-4 border-gray-300';
                            let badge = null;

                            // Check if it is a package appointment
                            let isMonthly = false;
                            let isBiweekly = false;
                            let isWalkin = false; // "Encaixe"
                            let activePkg: MonthlyPackage | undefined;

                            if (so) {
                                if (so.serviceType === 'pacote_mensal') isMonthly = true;
                                else if (so.serviceType === 'pacote_quinzenal') isBiweekly = true;
                                
                                if (so.scheduled === 'encaixe') isWalkin = true;
                            } else {
                                // Fallback
                                const mPkg = monthlyPackages?.find(p => p.petId === appt.petId && p.status === 'ativo');
                                if (mPkg && [mPkg.bath1, mPkg.bath2, mPkg.bath3, mPkg.bath4].includes(appt.date)) {
                                    isMonthly = true;
                                    activePkg = mPkg;
                                }
                                const bPkg = biweeklyPackages?.find(p => p.petId === appt.petId && p.status === 'ativo');
                                if (bPkg && [bPkg.bath1, bPkg.bath2].includes(appt.date)) {
                                    isBiweekly = true;
                                    activePkg = bPkg;
                                }
                            }

                            if (isMonthly) {
                                cardStyle = 'border-l-8 border-purple-600 bg-purple-50 dark:bg-purple-900/20';
                                badge = <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full font-bold border border-purple-200 ml-2">Pacote Mensal</span>;
                            } else if (isBiweekly) {
                                cardStyle = 'border-l-8 border-pink-500 bg-pink-50 dark:bg-pink-900/20';
                                badge = <span className="bg-pink-100 text-pink-800 text-xs px-2 py-1 rounded-full font-bold border border-pink-200 ml-2">Pacote Quinzenal</span>;
                            } else if (isWalkin) {
                                cardStyle = 'border-l-8 border-orange-500 bg-orange-50 dark:bg-orange-900/20';
                                badge = <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full font-bold border border-orange-200 ml-2">Encaixe</span>;
                            } else {
                                cardStyle = 'border-l-8 border-green-500 bg-green-50 dark:bg-green-900/20';
                                badge = <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-bold border border-green-200 ml-2">Agendado</span>;
                            }

                            return (
                                <div key={appt.id} className={`p-4 bg-white dark:bg-dark-card rounded-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between ${cardStyle}`}>
                                    <div className="flex items-center mb-3 md:mb-0 w-full md:w-1/2">
                                        <img src={pet?.photo || `https://ui-avatars.com/api/?name=${pet?.name?.charAt(0)}&background=random`} alt={pet?.name} className="w-14 h-14 rounded-full object-cover mr-4" />
                                        <div className="flex-grow">
                                            <div className="flex items-center flex-wrap gap-y-1">
                                                <button onClick={() => pet && onPetClick(pet)} className="font-bold text-lg text-dark dark:text-light text-left hover:text-primary transition-colors mr-1">{pet?.name || 'Pet não encontrado'}</button>
                                                {badge}
                                                {so && getBehaviorBadge(so.behavior)}
                                            </div>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Responsável: {client?.name || 'N/A'}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-gray-600 dark:text-gray-300">{appt.services.join(', ')}</span>
                                                {getPaymentStatus(so, activePkg)}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <div className="text-center">
                                            <p className="text-xs text-gray-500">Horário</p>
                                            <p className="font-semibold text-lg">{appt.time}</p>
                                        </div>
                                        <div className="w-40">
                                            <select 
                                                value={appt.status} 
                                                onChange={(e) => onUpdateStatus(appt.id, e.target.value as Appointment['status'])}
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-dark-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm bg-light dark:bg-dark-bg"
                                            >
                                                {statusOptions.map(status => <option key={status} value={status}>{status}</option>)}
                                            </select>
                                        </div>
                                        {so && (
                                            <button 
                                                onClick={() => onEditServiceOrder(so)} 
                                                className="p-2 text-blue-500 hover:bg-blue-50 rounded-full" 
                                                title="Editar Detalhes"
                                            >
                                                <EditIcon className="w-5 h-5"/>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Section>
        </div>
    );
};

interface WorkInProgressViewProps {
    appointments: Appointment[];
    pets: Pet[];
    employees: Employee[];
    serviceOrders: ServiceOrder[];
    monthlyPackages: MonthlyPackage[];
    biweeklyPackages: MonthlyPackage[];
    onUpdateStatus: (appointmentId: string, status: Appointment['status']) => void;
    onUpdateEmployee: (appointmentId: string, employeeId: string) => void;
    onEditServiceOrder: (so: ServiceOrder) => void;
}

const WorkInProgressView: React.FC<WorkInProgressViewProps> = ({ appointments, pets, employees, serviceOrders, monthlyPackages, biweeklyPackages, onUpdateStatus, onUpdateEmployee, onEditServiceOrder }) => {
    // Filter only active active workflow statuses
    const activeStatuses: Appointment['status'][] = ['No Canil', 'Banho', 'Secando', 'Tosando', 'Foto', 'Pronto'];
    
    const activeAppointments = useMemo(() => 
        appointments.filter(a => activeStatuses.includes(a.status)),
    [appointments]);

    const columns = [
        { title: 'Aguardando / Canil', status: 'No Canil', color: 'bg-orange-100 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800' },
        { title: 'Banho', status: 'Banho', color: 'bg-cyan-100 dark:bg-cyan-900/20 border-cyan-200 dark:border-cyan-800' },
        { title: 'Secando', status: 'Secando', color: 'bg-teal-100 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800' },
        { title: 'Tosando', status: 'Tosando', color: 'bg-indigo-100 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800' },
        { title: 'Foto', status: 'Foto', color: 'bg-pink-100 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800' },
        { title: 'Pronto', status: 'Pronto', color: 'bg-green-100 dark:bg-green-900/20 border-green-200 dark:border-green-800' },
    ];

    const getNextStatus = (current: string): Appointment['status'] | null => {
      const flow: Appointment['status'][] = ['No Canil', 'Banho', 'Secando', 'Tosando', 'Foto', 'Pronto', 'Finalizado'];
      const idx = flow.indexOf(current as Appointment['status']);
      if (idx !== -1 && idx < flow.length - 1) return flow[idx + 1];
      return null;
    };

    const getPrevStatus = (current: string): Appointment['status'] | null => {
      const flow: Appointment['status'][] = ['No Canil', 'Banho', 'Secando', 'Tosando', 'Foto', 'Pronto'];
      const idx = flow.indexOf(current as Appointment['status']);
      if (idx > 0) return flow[idx - 1];
      return null;
    };

    const getServiceOrder = (appt: Appointment) => {
        // Try to find matching service order by petId and date (approximation)
        return serviceOrders.find(so => so.petId === appt.petId && so.date === appt.date);
    };

    const getPackageInfo = (petId: string, date: string) => {
        const allPackages = [...monthlyPackages, ...biweeklyPackages];
        const pkg = allPackages.find(p => p.petId === petId);
        if (!pkg) return null;

        const isMonthly = monthlyPackages.some(p => p.id === pkg.id);
        const type = isMonthly ? 'Mensal' : 'Quinzenal';
        
        let bathNumber = 0;
        if (pkg.bath1 === date) bathNumber = 1;
        else if (pkg.bath2 === date) bathNumber = 2;
        else if (pkg.bath3 === date) bathNumber = 3;
        else if (pkg.bath4 === date) bathNumber = 4;

        if (bathNumber === 0) return null; // Not a package bath for today

        let status = `${bathNumber}º Banho`;
        if (bathNumber === 1) status += ' (Início)';
        if (isMonthly && bathNumber === 4) status += ' (Último)';
        if (!isMonthly && bathNumber === 2) status += ' (Último)';

        return { type, status, pkg };
    };

    return (
        <div className="h-full flex flex-col">
            <h1 className="text-3xl font-bold text-dark dark:text-light mb-6">Procedimentos em Andamento</h1>
            <div className="flex-1 overflow-x-auto pb-4">
                <div className="flex gap-4 min-w-max h-full">
                    {columns.map(col => (
                        <div key={col.status} className={`w-80 rounded-xl border ${col.color} p-3 flex flex-col h-full`}>
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="font-bold text-dark dark:text-light">{col.title}</h3>
                                <span className="bg-white dark:bg-dark-bg px-2 py-0.5 rounded-full text-xs font-bold shadow-sm">
                                    {activeAppointments.filter(a => a.status === col.status).length}
                                </span>
                            </div>
                            <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                                {activeAppointments.filter(a => a.status === col.status).map(appt => {
                                    const pet = pets.find(p => p.id === appt.petId);
                                    const so = getServiceOrder(appt);
                                    const pkgInfo = getPackageInfo(appt.petId, appt.date);

                                    // Derived grooming info
                                    let groomingDetails = [];
                                    if (so) {
                                        if (so.estheticServices.tosaHigienica) groomingDetails.push("Tosa Higiênica");
                                        if (so.estheticServices.tosaBebe) groomingDetails.push("Tosa Bebê");
                                        if (so.estheticServices.tosaMaquina) groomingDetails.push("Máquina");
                                        if (so.estheticServices.tosaTesoura) groomingDetails.push("Tesoura");
                                        if (so.estheticServices.tosaRaspada) groomingDetails.push("Raspada");
                                        if (so.hairLength) groomingDetails.push(`Lâmina: ${so.hairLength}`);
                                        if (so.estheticServices.desembolo) groomingDetails.push("⚠️ Desembolo");
                                    }

                                    return (
                                        <div key={appt.id} className="bg-white dark:bg-dark-card p-3 rounded-lg shadow-sm border border-gray-100 dark:border-dark-border flex flex-col gap-2 relative group">
                                            {/* Edit Button (visible on hover) */}
                                            {so && (
                                                <button 
                                                    onClick={() => onEditServiceOrder(so)}
                                                    className="absolute top-2 right-2 bg-white dark:bg-gray-700 p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                                    title="Editar Detalhes"
                                                >
                                                    <EditIcon className="w-4 h-4 text-blue-500" />
                                                </button>
                                            )}

                                            {/* Header */}
                                            <div className="flex items-start gap-3">
                                                <img src={pet?.photo || `https://ui-avatars.com/api/?name=${pet?.name?.charAt(0)}&background=random`} alt={pet?.name} className="w-12 h-12 rounded-full object-cover" />
                                                <div>
                                                    <p className="font-bold text-sm text-dark dark:text-light">{pet?.name}</p>
                                                    <p className="text-xs text-gray-500">{pet?.breed}</p>
                                                    {/* Behavior Badge in Card */}
                                                    {so?.behavior && (
                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded border uppercase font-bold mt-1 inline-block ${
                                                            so.behavior === 'calmo' ? 'bg-green-50 text-green-700 border-green-200' :
                                                            so.behavior === 'agitado' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                                            'bg-red-50 text-red-700 border-red-200'
                                                        }`}>
                                                            {so.behavior}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Package Badge */}
                                            {pkgInfo && (
                                                <div className="bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 text-xs px-2 py-1 rounded font-medium text-center border border-purple-200 dark:border-purple-800">
                                                    Pacote {pkgInfo.type}: {pkgInfo.status}
                                                </div>
                                            )}

                                            {/* Service Details */}
                                            <div className="text-xs space-y-1 bg-slate-50 dark:bg-slate-800/50 p-2 rounded">
                                                {groomingDetails.length > 0 ? (
                                                    <div className="flex flex-wrap gap-1">
                                                        {groomingDetails.map((detail, idx) => (
                                                            <span key={idx} className="bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-600 px-1.5 py-0.5 rounded text-gray-700 dark:text-gray-300">
                                                                {detail}
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 italic">Banho Simples / Sem detalhes extras</span>
                                                )}
                                                {so?.estheticServicesNotes && (
                                                    <p className="text-gray-500 italic border-t border-gray-200 dark:border-gray-700 pt-1 mt-1">"{so.estheticServicesNotes}"</p>
                                                )}
                                            </div>

                                            {/* Employee Selector */}
                                            <div className="mt-auto pt-2">
                                                <select 
                                                    value={appt.employeeId || ''} 
                                                    onChange={(e) => onUpdateEmployee(appt.id, e.target.value)}
                                                    className="w-full text-xs p-1.5 rounded border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-bg focus:ring-1 focus:ring-primary focus:border-primary"
                                                >
                                                    <option value="">Selecione o Profissional...</option>
                                                    {employees.map(emp => (
                                                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Payment Method Display */}
                                            <div className="text-xs text-gray-500 mt-1 flex justify-between items-center border-t border-gray-100 dark:border-dark-border pt-1">
                                                <span>Pagamento:</span>
                                                {pkgInfo ? (
                                                    <span className={`font-bold ${pkgInfo.pkg.firstBathPaid === 'sim' ? 'text-green-600' : 'text-red-500'}`}>
                                                        {pkgInfo.pkg.firstBathPaid === 'sim' ? 'Pago (Pct)' : 'Pendente'}
                                                    </span>
                                                ) : (
                                                    <span className={`font-bold ${so?.paidOnDelivery ? 'text-green-600' : 'text-red-500'}`}>
                                                        {so?.paidOnDelivery ? 'Pago' : 'A Pagar'}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Controls */}
                                            <div className="flex justify-between pt-2 border-t border-gray-100 dark:border-dark-border">
                                                <button 
                                                    onClick={() => {
                                                        const prev = getPrevStatus(appt.status);
                                                        if (prev) onUpdateStatus(appt.id, prev);
                                                    }}
                                                    disabled={!getPrevStatus(appt.status)}
                                                    className="p-1 hover:bg-slate-100 dark:hover:bg-gray-700 rounded disabled:opacity-30"
                                                >
                                                    <ChevronLeftIcon className="w-4 h-4 text-gray-500" />
                                                </button>
                                                <button 
                                                    onClick={() => {
                                                        const next = getNextStatus(appt.status);
                                                        if (next) onUpdateStatus(appt.id, next);
                                                    }}
                                                    className="p-1 hover:bg-slate-100 dark:hover:bg-gray-700 rounded text-primary"
                                                >
                                                    <ChevronRightIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
  
interface GestaoViewProps {
    serviceOrders: ServiceOrder[];
    appointments: Appointment[];
    sales?: Sale[]; // Added sales prop
    monthlyPackages: MonthlyPackage[]; // Added
    biweeklyPackages: MonthlyPackage[]; // Added
}
const GestaoView: React.FC<GestaoViewProps> = ({ serviceOrders, appointments, sales = [], monthlyPackages, biweeklyPackages }) => {
    const [timeframe, setTimeframe] = useState<'day' | 'week' | 'month' | 'year' | 'custom'>('day');
    const [customDateRange, setCustomDateRange] = useState({
        start: new Date().toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
    });

    const filteredData = useMemo(() => {
        // Custom date range takes precedence
        if (customDateRange.start && customDateRange.end && timeframe === 'custom') {
            const start = new Date(customDateRange.start.replace(/-/g, '/'));
            start.setHours(0, 0, 0, 0);
            const end = new Date(customDateRange.end.replace(/-/g, '/'));
            end.setHours(23, 59, 59, 999);
            
            return {
                appointments: appointments.filter(a => {
                    const itemDate = new Date(a.date.replace(/-/g, '/')).getTime();
                    return itemDate >= start.getTime() && itemDate <= end.getTime();
                }),
                sales: sales.filter(s => {
                    const itemDate = new Date(s.date.replace(/-/g, '/')).getTime();
                    return itemDate >= start.getTime() && itemDate <= end.getTime();
                })
            };
        }

        // Fallback to timeframe buttons
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay()).getTime();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
        const yearStart = new Date(now.getFullYear(), 0, 1).getTime();

        const checkDate = (dateString: string) => {
             const itemDate = new Date(dateString.replace(/-/g, '/')).setHours(0,0,0,0);
             switch (timeframe) {
                case 'day': return itemDate === today;
                case 'week': return itemDate >= weekStart;
                case 'month': return itemDate >= monthStart;
                case 'year': return itemDate >= yearStart;
                default: return true;
            }
        }

        return {
            appointments: appointments.filter(a => checkDate(a.date)),
            sales: sales.filter(s => checkDate(s.date))
        };
    }, [timeframe, appointments, serviceOrders, customDateRange, sales]);

    const stats = useMemo(() => {
        const uniquePetIds = new Set(filteredData.appointments.map(d => d.petId));
        const relevantServiceOrders = serviceOrders.filter(so => filteredData.appointments.some(a => a.petId === so.petId && a.date === so.date));

        const bathCount = relevantServiceOrders.filter(so => so.estheticServices.banho).length;
        const groomCount = relevantServiceOrders.filter(so => so.estheticServices.tosaBebe || so.estheticServices.tosaHigienica || so.estheticServices.tosaMaquina || so.estheticServices.tosaRaspada || so.estheticServices.tosaTesoura).length;
        
        const receptionCount = filteredData.appointments.filter(d => d.origin === 'Recepção').length;
        const taxiCount = filteredData.appointments.filter(d => d.origin === 'Táxi').length;
        const salesCount = filteredData.sales.length;

        // Current Active Packages (Not filtered by time, as "Active" is a current state)
        const activeMonthly = monthlyPackages.filter(p => p.status === 'ativo').length;
        const activeBiweekly = biweeklyPackages.filter(p => p.status === 'ativo').length;

        return {
            pets: uniquePetIds.size,
            baths: bathCount,
            grooms: groomCount,
            reception: receptionCount,
            taxi: taxiCount,
            sales: salesCount,
            activeMonthly,
            activeBiweekly
        };
    }, [filteredData, serviceOrders, monthlyPackages, biweeklyPackages]);
    
    const handleTimeframeClick = (tf: 'day' | 'week' | 'month' | 'year') => {
        setTimeframe(tf);
    }

    const chartData = [
        { label: 'Banhos', value: stats.baths },
        { label: 'Tosas', value: stats.grooms },
        { label: 'Vendas', value: stats.sales },
        { label: 'Pct. Mensal (Novos)', value: monthlyPackages.filter(p => filteredData.sales.some(s => s.date === p.contractDate)).length }, // Approximate new packages in period
        { label: 'Pct. Quinzenal (Novos)', value: biweeklyPackages.filter(p => filteredData.sales.some(s => s.date === p.contractDate)).length },
    ];

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center flex-wrap gap-4">
                <h1 className="text-3xl font-bold text-dark dark:text-light">Gestão e Relatórios</h1>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm">
                        <input type="date" value={customDateRange.start} onChange={e => { setCustomDateRange(p => ({...p, start: e.target.value})); setTimeframe('custom'); }} className="input-style px-2 py-1 bg-white dark:bg-dark-card border-gray-300 dark:border-dark-border" />
                        <span>até</span>
                        <input type="date" value={customDateRange.end} onChange={e => { setCustomDateRange(p => ({...p, end: e.target.value})); setTimeframe('custom'); }} className="input-style px-2 py-1 bg-white dark:bg-dark-card border-gray-300 dark:border-dark-border" />
                    </div>

                    <div className="flex items-center space-x-2 p-1 bg-slate-100 dark:bg-dark-card rounded-lg">
                        {(['day', 'week', 'month', 'year'] as const).map(tf => (
                            <button key={tf} onClick={() => handleTimeframeClick(tf)} className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${timeframe === tf ? 'bg-primary text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-dark-bg'}`}>
                                {tf === 'day' ? 'Dia' : tf === 'week' ? 'Semana' : tf === 'month' ? 'Mês' : 'Ano'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Pct. Mensais Ativos (Total)" value={stats.activeMonthly} icon={<PackageIcon className="w-7 h-7 text-purple-600"/>} isCurrency={false} />
                <StatCard title="Pct. Quinzenais Ativos (Total)" value={stats.activeBiweekly} icon={<PackageIcon className="w-7 h-7 text-pink-600"/>} isCurrency={false} />
                <StatCard title="Total Banhos" value={stats.baths} icon={<BathIcon className="w-7 h-7"/>} isCurrency={false} />
                <StatCard title="Total Tosas" value={stats.grooms} icon={<ScissorsIcon className="w-7 h-7"/>} isCurrency={false} />
                <StatCard title="Vendas Realizadas" value={stats.sales} icon={<CartIcon className="w-7 h-7"/>} isCurrency={false} />
                <StatCard title="Pets Atendidos" value={stats.pets} icon={<PetIcon className="w-7 h-7"/>} isCurrency={false} />
                <StatCard title="Atend. Recepção" value={stats.reception} icon={<ReceptionIcon className="w-7 h-7"/>} isCurrency={false} />
                <StatCard title="Atend. Táxi Dog" value={stats.taxi} icon={<TaxiIcon className="w-7 h-7"/>} isCurrency={false} />
            </div>

            <div className="mt-8">
                <BarChart data={chartData} title={`Resumo de Atividades (${timeframe === 'day' ? 'Hoje' : timeframe === 'week' ? 'Esta Semana' : timeframe === 'month' ? 'Este Mês' : 'Este Ano'})`} />
            </div>
        </div>
    );
};

interface ServiceHistoryViewProps {
    serviceOrders: ServiceOrder[];
    pets: Pet[];
    clients: Client[];
    employees: Employee[];
}
const ServiceHistoryView: React.FC<ServiceHistoryViewProps> = ({ serviceOrders, pets, clients, employees }) => {
    const [searchTerm, setSearchTerm] = useState('');

    // Sort by date descending
    const sortedOrders = useMemo(() => {
        return [...serviceOrders].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [serviceOrders]);

    const filteredOrders = useMemo(() => {
        if (!searchTerm) return sortedOrders;
        const lower = searchTerm.toLowerCase();
        return sortedOrders.filter(so => {
            const pet = pets.find(p => p.id === so.petId);
            const client = clients.find(c => c.id === pet?.ownerId);
            const employee = employees.find(e => e.id === so.employeeId);
            return (
                pet?.name.toLowerCase().includes(lower) ||
                client?.name.toLowerCase().includes(lower) ||
                employee?.name.toLowerCase().includes(lower) ||
                so.date.includes(lower)
            );
        });
    }, [sortedOrders, searchTerm, pets, clients, employees]);

    const getServiceSummary = (so: ServiceOrder) => {
        const parts = [];
        if (so.serviceType === 'pacote_mensal') parts.push('Pacote Mensal');
        else if (so.serviceType === 'pacote_quinzenal') parts.push('Pacote Quinzenal');
        else parts.push('Avulso');

        if (so.estheticServices.banho) parts.push('Banho');
        if (so.estheticServices.tosaMaquina || so.estheticServices.tosaTesoura || so.estheticServices.tosaBebe) parts.push('Tosa');
        return parts.join(' / ');
    };

    return (
        <div className="space-y-6">
            <Section title="Histórico de Serviços Realizados">
                <div className="mb-4">
                    <input 
                        type="text" 
                        placeholder="Buscar por data, pet, cliente ou funcionário..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border dark:border-dark-border rounded-lg bg-light dark:bg-dark-bg"
                    />
                </div>
                <Table headers={['Data', 'Cliente / Pet', 'Origem', 'Serviços', 'Profissional', 'Valor']}>
                    {filteredOrders.map(so => {
                        const pet = pets.find(p => p.id === so.petId);
                        const client = clients.find(c => c.id === pet?.ownerId);
                        const employee = employees.find(e => e.id === so.employeeId);
                        
                        return (
                            <tr key={so.id} className="bg-white dark:bg-dark-card border-b dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-bg/50">
                                <td className="px-6 py-4 whitespace-nowrap">{formatDate(so.date)}</td>
                                <td className="px-6 py-4">
                                    <div className="font-medium text-dark dark:text-light">{pet?.name || 'Pet N/A'}</div>
                                    <div className="text-xs text-gray-500">{client?.name || 'Cliente N/A'}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`flex items-center gap-2 ${so.taxiDog ? 'text-secondary' : 'text-primary'}`}>
                                        {so.taxiDog ? <TaxiIcon className="w-4 h-4"/> : <ReceptionIcon className="w-4 h-4"/>}
                                        {so.taxiDog ? 'Táxi Dog' : 'Recepção'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm">{getServiceSummary(so)}</td>
                                <td className="px-6 py-4">
                                    {employee ? (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                                            {employee.name}
                                        </span>
                                    ) : (
                                        <span className="text-gray-400 italic">Não atribuído</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 font-bold">{formatCurrency(so.price)}</td>
                            </tr>
                        );
                    })}
                </Table>
            </Section>
        </div>
    );
};
  
interface PackagesViewProps {
    monthlyPackages: MonthlyPackage[];
    biweeklyPackages: MonthlyPackage[];
    pets: Pet[];
    clients: Client[];
    onEdit: (pkg: MonthlyPackage, type: 'mensal' | 'quinzenal') => void;
    onView: (pkg: MonthlyPackage) => void;
}
const PackagesView: React.FC<PackagesViewProps> = ({ monthlyPackages, biweeklyPackages, pets, clients, onEdit, onView }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filterPackages = (packages: MonthlyPackage[]) => {
        if (!searchTerm) return packages;
        return packages.filter(pkg => {
            const pet = pets.find(p => p.id === pkg.petId);
            if (!pet) return false;
            const owner = clients.find(c => c.id === pet.ownerId);
            const lowerSearch = searchTerm.toLowerCase();
            return pet.name.toLowerCase().includes(lowerSearch) ||
                   pet.rg.toLowerCase().includes(lowerSearch) ||
                   (owner && owner.name.toLowerCase().includes(lowerSearch));
        });
    };

    interface PackageGridProps {
        packages: MonthlyPackage[];
        onEdit: (pkg: MonthlyPackage, type: 'mensal' | 'quinzenal') => void;
        onView: (pkg: MonthlyPackage) => void;
    }
    const PackageGrid: React.FC<PackageGridProps> = ({ packages, onEdit, onView }) => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {packages.map(pkg => {
                const pet = pets.find(p => p.id === pkg.petId);
                if (!pet) return null;
                const owner = clients.find(c => c.id === pet.ownerId);
                return (
                    <div key={pkg.id} className={`bg-white dark:bg-dark-card rounded-xl shadow-sm overflow-hidden flex flex-col p-4 border-l-4 ${pkg.status === 'ativo' ? 'border-green-500' : 'border-gray-300'}`}>
                        <div className="flex items-center mb-3">
                             <img src={pet.photo || `https://ui-avatars.com/api/?name=${pet.name.charAt(0)}&background=random`} alt={pet.name} className="w-12 h-12 rounded-full object-cover mr-3" />
                             <div>
                                 <h3 className="font-bold text-dark dark:text-light">{pet.name}</h3>
                                 <p className="text-xs text-gray-500 dark:text-gray-400">Resp: {owner?.name || 'N/A'}</p>
                             </div>
                        </div>
                        <div className="text-sm space-y-2 flex-grow bg-slate-50 dark:bg-dark-bg p-3 rounded-md">
                            <p><span className="font-semibold">Início:</span> {formatDate(pkg.contractDate)}</p>
                            <p><span className="font-semibold">Renovação:</span> {formatDate(pkg.renewalDate)}</p>
                            <p><span className="font-semibold">Pagamento:</span> 
                                {pkg.firstBathPaid === 'sim' ? ' Pago' : ` Vence dia ${pkg.paymentDay}`}
                            </p>
                        </div>
                        <div className="mt-4 flex space-x-2">
                             <button onClick={() => onView(pkg)} className="flex-1 px-3 py-2 text-xs bg-secondary text-white rounded-md hover:bg-secondary/90 transition-colors">Ver Detalhes</button>
                             <button onClick={() => onEdit(pkg, pkg.bath3 ? 'mensal' : 'quinzenal')} className="flex-1 px-3 py-2 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">Editar</button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
    
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-dark dark:text-light">Gerenciar Pacotes</h1>
             <div className="mb-4">
                <input 
                    type="text"
                    placeholder="Buscar por nome do pet, RG ou nome do responsável..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 border dark:border-dark-border rounded-lg bg-light dark:bg-dark-bg"
                />
            </div>

            <Section title="Pacotes Mensais">
                <PackageGrid packages={filterPackages(monthlyPackages)} onEdit={onEdit} onView={onView} />
            </Section>
            <Section title="Pacotes Quinzenais">
                <PackageGrid packages={filterPackages(biweeklyPackages)} onEdit={onEdit} onView={onView} />
            </Section>
        </div>
    );
};

interface PublicHealthFormViewProps {
  pet: Pet;
  owner: Client;
  onSave: (petId: string, data: PetHealthInfoSaveData) => void;
}
const PublicHealthFormView: React.FC<PublicHealthFormViewProps> = ({ pet, owner, onSave }) => {
  return (
    <div className="min-h-screen bg-light dark:bg-dark-bg flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white dark:bg-dark-card rounded-xl shadow-2xl p-8">
        <h1 className="text-2xl font-bold text-center text-primary mb-2">Ficha de Saúde - {pet.name}</h1>
        <p className="text-center text-gray-600 dark:text-gray-400 mb-6">Por favor, preencha ou atualize as informações de saúde do seu pet. Responsável: {owner.name}</p>
        <PetHealthInfoForm pet={pet} onSave={onSave} onDelete={() => {}} onShareHealthInfoLink={() => {}} isPublicView={true} />
      </div>
    </div>
  );
};

interface CalendarioViewProps {
  appointments: Appointment[];
  monthlyPackages: MonthlyPackage[];
  pets: Pet[];
  onPetClick: (pet: Pet) => void;
}
const CalendarioView: React.FC<CalendarioViewProps> = ({ appointments, monthlyPackages, pets, onPetClick }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const startOfWeek = useMemo(() => {
        const date = new Date(currentDate);
        const day = date.getDay();
        const diff = date.getDate() - day;
        return new Date(date.setDate(diff));
    }, [currentDate]);

    const weekDays = useMemo(() => {
        return Array.from({ length: 7 }).map((_, i) => {
            const date = new Date(startOfWeek);
            date.setDate(date.getDate() + i);
            return date;
        });
    }, [startOfWeek]);

    const getEventsForDate = (date: Date) => {
        const dateString = date.toISOString().split('T')[0];
        const dayAppointments = appointments.filter(a => a.date === dateString);
        // Removed separate packageBaths logic to avoid duplicates if appointments exist
        return { dayAppointments };
    };

    const handlePrevWeek = () => setCurrentDate(d => new Date(d.setDate(d.getDate() - 7)));
    const handleNextWeek = () => setCurrentDate(d => new Date(d.setDate(d.getDate() + 7)));

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-dark dark:text-light">Calendário</h1>
                <div className="flex items-center space-x-2">
                    <button onClick={handlePrevWeek} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-dark-bg"><ChevronLeftIcon /></button>
                    <h2 className="text-xl font-semibold text-dark dark:text-light text-center">
                        {startOfWeek.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                    </h2>
                    <button onClick={handleNextWeek} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-dark-bg"><ChevronRightIcon /></button>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-px bg-slate-200 dark:bg-dark-border border dark:border-dark-border rounded-lg overflow-hidden">
                {weekDays.map(day => (
                    <div key={day.toString()} className="bg-white dark:bg-dark-card min-h-[60vh]">
                        <div className="text-center py-2 border-b dark:border-dark-border">
                            <p className="text-sm text-gray-500">{day.toLocaleDateString('pt-BR', { weekday: 'short' })}</p>
                            <p className="font-bold text-lg">{day.getDate()}</p>
                        </div>
                        <div className="p-2 space-y-2 overflow-y-auto h-[calc(60vh-50px)] custom-scrollbar">
                            {(() => {
                                const { dayAppointments } = getEventsForDate(day);
                                return (
                                    <>
                                        {dayAppointments.map(appt => {
                                            const pet = pets.find(p => p.id === appt.petId);
                                            const isPackage = appt.isPackage;
                                            return (
                                                <div key={appt.id} className={`p-2 rounded-md text-xs ${isPackage ? 'bg-secondary/10 text-secondary-dark' : 'bg-primary/10 text-primary-dark'}`}>
                                                    <button onClick={() => pet && onPetClick(pet)} className="font-semibold text-left w-full hover:underline">{appt.time} - {pet?.name}</button>
                                                    <p>{appt.services.join(', ')}</p>
                                                </div>
                                            );
                                        })}
                                    </>
                                );
                            })()}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

interface PetHistoryProps {
    pet: Pet;
    onClose: () => void;
    clients: Client[];
    serviceOrders: ServiceOrder[];
    monthlyPackages: MonthlyPackage[];
    openServiceOrderModal: () => void;
    openNewPackageModal: () => void;
    onDeleteServiceOrder: (id: string) => void;
    onOpenServiceOrderDetail: (so: ServiceOrder) => void;
    onOpenPackageDetail: (pkg: MonthlyPackage) => void;
    onRegisterPackageBath: () => void;
    onSaveHealthInfo: (petId: string, data: PetHealthInfoSaveData) => void;
    onDeleteHealthInfo: (petId: string) => void;
    onShareServiceOrder: (id: string) => void;
    onShareHealthInfoLink: (petId: string) => void;
    onEditServiceOrder?: (so: ServiceOrder) => void; // Added prop
    onSaveHistoryOrder?: (so: ServiceOrder) => void; // Added prop
}
const PetHistory: React.FC<PetHistoryProps> = (props) => {
    const { pet, onClose, clients, serviceOrders, monthlyPackages, openServiceOrderModal, openNewPackageModal, onDeleteServiceOrder, onOpenServiceOrderDetail, onOpenPackageDetail, onRegisterPackageBath, onSaveHealthInfo, onDeleteHealthInfo, onShareServiceOrder, onShareHealthInfoLink, onEditServiceOrder } = props;
    const [activeTab, setActiveTab] = useState<'history' | 'health' | 'packages'>('history');

    const owner = clients.find(c => c.id === pet.ownerId);
    const petServiceOrders = serviceOrders.filter(so => so.petId === pet.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const petPackages = monthlyPackages.filter(p => p.petId === pet.id);

    interface TabButtonProps {
      tab: 'history' | 'health' | 'packages';
      label: string;
    }
    const TabButton: React.FC<TabButtonProps> = ({tab, label}) => (
        <button onClick={() => setActiveTab(tab)} className={`px-4 py-2 text-sm font-medium rounded-t-lg ${activeTab === tab ? 'bg-primary text-white' : 'bg-slate-200 dark:bg-dark-border text-gray-600 dark:text-gray-300 hover:bg-slate-300 dark:hover:bg-gray-600'}`}>
            {label}
        </button>
    );
    
    const openAttachment = (dataUrl: string) => {
        const newTab = window.open();
        if (newTab) {
            newTab.document.write(`<img src="${dataUrl}" style="max-width: 100%; height: auto;" />`);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <button onClick={onClose} className="flex items-center text-sm text-primary mb-4 hover:underline">
                        <ChevronLeftIcon className="w-5 h-5" /> Voltar para a lista de pets
                    </button>
                    <div className="flex items-center">
                        <img src={pet.photo || `https://ui-avatars.com/api/?name=${pet.name.charAt(0)}&background=random`} alt={pet.name} className="w-24 h-24 rounded-full object-cover mr-6" />
                        <div>
                            <h1 className="text-3xl font-bold text-dark dark:text-light">{pet.name}</h1>
                            <p className="text-gray-600 dark:text-gray-400">{pet.breed} - {pet.age}</p>
                            <p className="text-gray-500 dark:text-gray-500">Responsável: <span className="font-medium text-secondary">{owner?.name || 'N/A'}</span></p>
                        </div>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <button onClick={openServiceOrderModal} className="px-4 py-2 bg-primary text-white rounded-lg text-sm">Nova O.S.</button>
                    <button onClick={openNewPackageModal} className="px-4 py-2 bg-secondary text-white rounded-lg text-sm">Novo Pacote</button>
                    <button onClick={onRegisterPackageBath} className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm">Registrar Banho</button>
                </div>
            </div>

            <div>
                <div className="border-b dark:border-dark-border">
                    <TabButton tab="history" label="Histórico de Atendimentos" />
                    <TabButton tab="health" label="Ficha de Saúde" />
                    <TabButton tab="packages" label="Pacotes Contratados" />
                </div>
                <div className="p-4 bg-white dark:bg-dark-card rounded-b-lg shadow-sm">
                    {activeTab === 'history' && (
                        <div>
                            {petServiceOrders.length === 0 ? <p>Nenhum atendimento registrado.</p> : (
                                <ul className="space-y-4">
                                    {petServiceOrders.map(so => (
                                        <li key={so.id} className="p-4 border dark:border-dark-border rounded-lg">
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <p className="font-bold">{formatDate(so.date)} - {so.time}</p>
                                                    <p className="text-sm text-gray-500">{Object.entries(so.estheticServices).filter(([,v]) => v).map(([k]) => k).join(', ')}</p>
                                                    {so.behavior && (
                                                        <p className="text-xs mt-1">
                                                            <span className={`font-semibold ${so.behavior === 'calmo' ? 'text-green-600' : so.behavior === 'agitado' ? 'text-yellow-600' : 'text-red-600'}`}>
                                                                Comportamento: {so.behavior.toUpperCase()}
                                                            </span>
                                                            {so.behaviorNotes && <span className="text-gray-500 ml-1">- {so.behaviorNotes}</span>}
                                                        </p>
                                                    )}
                                                    {so.attachments && so.attachments.length > 0 && (
                                                        <div className="mt-2 flex gap-2 overflow-x-auto">
                                                            {so.attachments.map((att, idx) => (
                                                                <img 
                                                                    key={idx} 
                                                                    src={att} 
                                                                    className="w-10 h-10 object-cover rounded cursor-pointer border hover:opacity-80" 
                                                                    onClick={() => openAttachment(att)} 
                                                                    alt="Anexo"
                                                                />
                                                            ))}
                                                        </div>
                                                    )}
                                                    {so.attachment && !so.attachments && (
                                                        <button onClick={() => openAttachment(so.attachment!)} className="mt-2 flex items-center text-xs text-blue-500 hover:underline">
                                                            <span className="mr-1">📎</span> Ver Arquivo/Foto Anexada
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <button onClick={() => onOpenServiceOrderDetail(so)} className="text-blue-500 hover:underline text-sm">Detalhes</button>
                                                    {onEditServiceOrder && (
                                                        <button onClick={() => onEditServiceOrder(so)} className="text-blue-500 hover:underline text-sm">Editar</button>
                                                    )}
                                                    <button onClick={() => onShareServiceOrder(so.id)} className="text-green-500"><WhatsAppIcon/></button>
                                                    <button onClick={() => onDeleteServiceOrder(so.id)} className="text-red-500"><DeleteIcon className="w-4 h-4"/></button>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                     {activeTab === 'health' && (
                        <PetHealthInfoForm pet={pet} onSave={onSaveHealthInfo} onDelete={onDeleteHealthInfo} onShareHealthInfoLink={onShareHealthInfoLink} />
                     )}
                     {activeTab === 'packages' && (
                         <div>
                             {petPackages.length === 0 ? <p>Nenhum pacote contratado.</p> : (
                                 <ul className="space-y-4">
                                     {petPackages.map(pkg => (
                                         <li key={pkg.id} className="p-4 border dark:border-dark-border rounded-lg flex justify-between items-center">
                                             <div>
                                                 <p className="font-bold">{pkg.bath3 ? 'Pacote Mensal' : 'Pacote Quinzenal'}</p>
                                                 <p className="text-sm text-gray-500">Contratado em: {formatDate(pkg.contractDate)}</p>
                                                 <p className="text-sm text-gray-500">Renova em: {formatDate(pkg.renewalDate)}</p>
                                                 {pkg.attachment && (
                                                        <button onClick={() => openAttachment(pkg.attachment!)} className="mt-2 flex items-center text-xs text-blue-500 hover:underline">
                                                            <span className="mr-1">📎</span> Ver Contrato Digitalizado
                                                        </button>
                                                    )}
                                             </div>
                                             <button onClick={() => onOpenPackageDetail(pkg)} className="text-blue-500 hover:underline text-sm">Ver Detalhes</button>
                                         </li>
                                     ))}
                                 </ul>
                             )}
                         </div>
                     )}
                </div>
            </div>
        </div>
    );
}

interface ServiceOrderDetailProps {
  serviceOrder: ServiceOrder;
  onViewContract: (so: ServiceOrder) => void;
}
const ServiceOrderDetail: React.FC<ServiceOrderDetailProps> = ({ serviceOrder, onViewContract }) => {
    const services = Object.entries(serviceOrder.estheticServices)
        .filter(([, value]) => value)
        .map(([key]) => key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()));

    return (
        <div className="space-y-4 text-sm">
            <p><strong>Data e Hora:</strong> {formatDate(serviceOrder.date)} às {serviceOrder.time}</p>
            <p><strong>Valor:</strong> {formatCurrency(serviceOrder.price)}</p>
            <p><strong>Serviços:</strong> {services.join(', ') || 'Nenhum especificado'}</p>
            {serviceOrder.estheticServicesNotes && <p><strong>Observações:</strong> {serviceOrder.estheticServicesNotes}</p>}
            <div className="flex justify-end pt-4">
                 <button onClick={() => onViewContract(serviceOrder)} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                    Ver O.S. Completa
                </button>
            </div>
        </div>
    );
};

interface PetHealthInfoFormProps {
    pet: Pet;
    onSave: (petId: string, data: PetHealthInfoSaveData) => void;
    onDelete: (petId: string) => void;
    onShareHealthInfoLink: (petId: string) => void;
    isPublicView?: boolean;
}
const PetHealthInfoForm: React.FC<PetHealthInfoFormProps> = ({ pet, onSave, onDelete, onShareHealthInfoLink, isPublicView = false }) => {
    const [healthInfo, setHealthInfo] = useState<PetHealthInfo>(pet.healthInfo || {});
    const [observations, setObservations] = useState(pet.observations || '');
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>(pet.uploadedFiles || []);
    const [isGeneratingTips, setIsGeneratingTips] = useState(false);
    const [careTips, setCareTips] = useState('');
    const [copySuccess, setCopySuccess] = useState('');


    const handleHealthInfoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setHealthInfo(prev => ({ ...prev, [name]: value }));
    };

    const handlePolyvalentChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setHealthInfo(prev => ({
            ...prev,
            polyvalentVaccine: {
                ...(prev.polyvalentVaccine || { type: '', date: '' }),
                [name]: value,
            } as PolyvalentVaccine,
        }));
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            Array.from(e.target.files).forEach((file: File) => {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const newFile: UploadedFile = {
                        id: `file-${Date.now()}-${Math.random()}`,
                        name: file.name,
                        dataUrl: event.target?.result as string,
                    };
                    setUploadedFiles(prev => [...prev, newFile]);
                };
                reader.readAsDataURL(file);
            });
        }
    };
    
    const removeFile = (fileId: string) => {
        setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
    };

    const handleGenerateTips = async () => {
        setIsGeneratingTips(true);
        const tips = await generatePetCareTips(pet.species, pet.breed);
        setCareTips(tips);
        setIsGeneratingTips(false);
    };

    const handleShareLink = () => {
        onShareHealthInfoLink(pet.id);
        setCopySuccess('Link copiado para a área de transferência!');
        setTimeout(() => setCopySuccess(''), 3000);
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(pet.id, { healthInfo, observations, uploadedFiles });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                {/* Vaccines */}
                <div className="md:col-span-2">
                    <h4 className="font-semibold text-dark dark:text-light mb-2 border-b dark:border-dark-border pb-1">Vacinação</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="polyvalentVaccineType" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Vacina Polivalente</label>
                            <select name="type" id="polyvalentVaccineType" value={healthInfo.polyvalentVaccine?.type || ''} onChange={handlePolyvalentChange} className="mt-1 block w-full input-style">
                                <option value="">Não aplicada</option>
                                <option value="V8">V8</option>
                                <option value="V10">V10</option>
                                <option value="V12">V12</option>
                                <option value="V14">V14</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="polyvalentVaccineDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data Polivalente</label>
                            <input type="date" name="date" id="polyvalentVaccineDate" value={healthInfo.polyvalentVaccine?.date || ''} onChange={handlePolyvalentChange} className="mt-1 block w-full input-style"/>
                        </div>
                        <div>
                            <label htmlFor="rabiesVaccineDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data Antirrábica</label>
                            <input type="date" name="rabiesVaccineDate" id="rabiesVaccineDate" value={healthInfo.rabiesVaccineDate || ''} onChange={handleHealthInfoChange} className="mt-1 block w-full input-style"/>
                        </div>
                    </div>
                </div>

                {/* Other Controls */}
                 <div className="md:col-span-2">
                    <h4 className="font-semibold text-dark dark:text-light mb-2 border-b dark:border-dark-border pb-1">Controles</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <div>
                            <label htmlFor="lastDewormingDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Última Vermifugação</label>
                            <input type="date" name="lastDewormingDate" id="lastDewormingDate" value={healthInfo.lastDewormingDate || ''} onChange={handleHealthInfoChange} className="mt-1 block w-full input-style"/>
                        </div>
                        <div>
                            <label htmlFor="fleaTickControlDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Controle Pulga/Carrapato</label>
                            <input type="date" name="fleaTickControlDate" id="fleaTickControlDate" value={healthInfo.fleaTickControlDate || ''} onChange={handleHealthInfoChange} className="mt-1 block w-full input-style"/>
                        </div>
                    </div>
                </div>
                
                 {/* Health Conditions */}
                 <div className="md:col-span-2">
                    <h4 className="font-semibold text-dark dark:text-light mb-2 border-b dark:border-dark-border pb-1">Condições de Saúde</h4>
                    <div>
                         <label htmlFor="comorbidities" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Comorbidades (Alergias, doenças crônicas, etc.)</label>
                         <textarea name="comorbidities" id="comorbidities" value={healthInfo.comorbidities || ''} onChange={(e) => setHealthInfo(p => ({...p, comorbidities: e.target.value}))} rows={3} className="mt-1 block w-full input-style" />
                    </div>
                </div>

                 {/* General Observations */}
                 <div className="md:col-span-2">
                    <h4 className="font-semibold text-dark dark:text-light mb-2 border-b dark:border-dark-border pb-1">Observações Gerais</h4>
                    <textarea value={observations} onChange={(e) => setObservations(e.target.value)} rows={4} className="mt-1 block w-full input-style" />
                </div>

                {/* File Uploads */}
                 <div className="md:col-span-2">
                    <h4 className="font-semibold text-dark dark:text-light mb-2 border-b dark:border-dark-border pb-1">Documentos e Exames</h4>
                     <input type="file" multiple onChange={handleFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-secondary/10 file:text-secondary hover:file:bg-secondary/20 transition-colors"/>
                     <div className="mt-2 space-y-2">
                         {uploadedFiles.map(file => (
                             <div key={file.id} className="flex items-center justify-between p-2 bg-slate-100 dark:bg-dark-bg rounded-md text-sm">
                                 <a href={file.dataUrl} target="_blank" rel="noopener noreferrer" className="truncate hover:underline">{file.name}</a>
                                 <button type="button" onClick={() => removeFile(file.id)} className="text-red-500 hover:text-red-700 ml-2">&times;</button>
                             </div>
                         ))}
                     </div>
                </div>

                {/* AI Care Tips & Share Button */}
                {!isPublicView && (
                <div className="md:col-span-2 space-y-2">
                    <div className="flex space-x-2">
                        <button type="button" onClick={handleGenerateTips} disabled={isGeneratingTips} className="flex-1 flex items-center justify-center px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 disabled:opacity-50 transition-colors">
                            <SparklesIcon className="w-5 h-5 mr-2"/>
                            {isGeneratingTips ? 'Gerando dicas...' : 'Gerar Dicas com IA'}
                        </button>
                        <button type="button" onClick={handleShareLink} className="flex-1 flex items-center justify-center px-4 py-2 bg-secondary/10 text-secondary rounded-lg hover:bg-secondary/20 transition-colors">
                            <Share2Icon className="w-5 h-5 mr-2"/>
                            Compartilhar Link
                        </button>
                    </div>
                    {copySuccess && <p className="text-sm text-green-600 text-center animate-pulse">{copySuccess}</p>}
                    {careTips && (
                        <div className="mt-4 p-4 bg-slate-50 dark:bg-dark-bg rounded-lg prose dark:prose-invert max-w-none text-sm whitespace-pre-wrap">{careTips}</div>
                    )}
                </div>
                )}
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t dark:border-dark-border mt-6">
                {!isPublicView && (
                    <button type="button" onClick={() => onDelete(pet.id)} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Apagar Tudo</button>
                )}
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md">Salvar Informações</button>
             </div>
        </form>
    )
};


interface RegisterPackageBathFormProps {
  pkg: MonthlyPackage;
  pet: Pet;
  onRegister: (pkg: MonthlyPackage, details: RegisterPackageBathDetails) => void;
  onCancel: () => void;
}
const RegisterPackageBathForm: React.FC<RegisterPackageBathFormProps> = ({ pkg, pet, onRegister, onCancel }) => {
    const [details, setDetails] = useState({
        desembolo: false,
        desemboloPrice: '' as number | '',
        tosa: false,
        tosaPrice: '' as number | '',
        taxiDog: pkg.taxiDog === 'sim',
        taxiDogPrice: '' as number | '',
        notes: '',
    });

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setDetails(prev => ({ ...prev, [name]: checked }));
    };
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setDetails(prev => ({ 
            ...prev, 
            [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value 
        }));
    };

    const handleSubmit = () => {
        onRegister(pkg, {
            ...details,
            desemboloPrice: Number(details.desemboloPrice) || 0,
            tosaPrice: Number(details.tosaPrice) || 0,
            taxiDogPrice: Number(details.taxiDogPrice) || 0,
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center p-4 bg-slate-50 dark:bg-dark-bg rounded-lg">
                <img src={pet.photo || `https://ui-avatars.com/api/?name=${pet.name.charAt(0)}&background=random`} alt={pet.name} className="w-16 h-16 rounded-full object-cover mr-4" />
                <div>
                    <h3 className="text-lg font-bold text-dark dark:text-light">{pet.name}</h3>
                    <p className="text-sm text-gray-500">Confirmar registro de banho para o pacote ativo.</p>
                </div>
            </div>

            <div>
                <h4 className="font-semibold mb-3 text-dark dark:text-light">Serviços Extras e Opções</h4>
                <div className="space-y-4">
                    <div className="flex items-center space-x-4 p-3 border dark:border-dark-border rounded-lg">
                        <label className="flex items-center cursor-pointer">
                            <input type="checkbox" name="tosa" checked={details.tosa} onChange={handleCheckboxChange} className="w-5 h-5 text-primary rounded focus:ring-primary"/>
                            <span className="ml-2 font-medium">Tosa</span>
                        </label>
                        {details.tosa && (
                            <div className="flex items-center">
                                <label htmlFor="tosaPrice" className="text-sm mr-2">Valor (R$):</label>
                                <input type="number" name="tosaPrice" id="tosaPrice" value={details.tosaPrice} onChange={handleInputChange} className="w-28 px-2 py-1 border border-gray-300 dark:border-dark-border rounded-md text-sm" />
                            </div>
                        )}
                    </div>
                     <div className="flex items-center space-x-4 p-3 border dark:border-dark-border rounded-lg">
                        <label className="flex items-center cursor-pointer">
                            <input type="checkbox" name="desembolo" checked={details.desembolo} onChange={handleCheckboxChange} className="w-5 h-5 text-primary rounded focus:ring-primary"/>
                            <span className="ml-2 font-medium">Desembolo</span>
                        </label>
                        {details.desembolo && (
                            <div className="flex items-center">
                                <label htmlFor="desemboloPrice" className="text-sm mr-2">Valor (R$):</label>
                                <input type="number" name="desemboloPrice" id="desemboloPrice" value={details.desemboloPrice} onChange={handleInputChange} className="w-28 px-2 py-1 border border-gray-300 dark:border-dark-border rounded-md text-sm" />
                            </div>
                        )}
                    </div>
                     <div className="p-3 border dark:border-dark-border rounded-lg">
                         <label className="flex items-center cursor-pointer">
                            <input type="checkbox" name="taxiDog" checked={details.taxiDog} onChange={handleCheckboxChange} className="w-5 h-5 text-primary rounded focus:ring-primary"/>
                            <span className="ml-2 font-medium">Usar Táxi Dog</span>
                        </label>
                        {details.taxiDog && (
                            <div className="flex items-center mt-2">
                                <label htmlFor="taxiDogPrice" className="text-sm mr-2">Valor (R$):</label>
                                <input type="number" name="taxiDogPrice" id="taxiDogPrice" value={details.taxiDogPrice} onChange={handleInputChange} className="w-28 px-2 py-1 border border-gray-300 dark:border-dark-border rounded-md text-sm" />
                            </div>
                        )}
                    </div>
                    <div>
                         <label htmlFor="notes" className="font-medium mb-1 block">Observações</label>
                         <textarea name="notes" id="notes" value={details.notes} onChange={handleInputChange} rows={3} className="w-full px-3 py-2 border border-gray-300 dark:border-dark-border rounded-md shadow-sm" />
                    </div>
                </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t dark:border-dark-border">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 dark:bg-dark-border dark:text-gray-200 dark:hover:bg-gray-600">Cancelar</button>
                <button type="button" onClick={handleSubmit} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 shadow-md">Salvar Registro</button>
            </div>
        </div>
    );
};

export default function App() {
  const [currentView, setCurrentView] = useState<View>(View.Dashboard);
  
  // Data State
  const [clients, setClients] = useLocalStorage<Client[]>('clients', initialClients);
  const [pets, setPets] = useLocalStorage<Pet[]>('pets', initialPets);
  const [products, setProducts] = useLocalStorage<Product[]>('products', initialProducts);
  const [services, setServices] = useLocalStorage<Service[]>('services', initialServices);
  const [procedures, setProcedures] = useLocalStorage<Procedure[]>('procedures', initialProcedures);
  const [sales, setSales] = useLocalStorage<Sale[]>('sales', initialSales);
  const [serviceOrders, setServiceOrders] = useLocalStorage<ServiceOrder[]>('serviceOrders', []);
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', initialExpenses);
  const [monthlyPackages, setMonthlyPackages] = useLocalStorage<MonthlyPackage[]>('monthlyPackages', initialMonthlyPackages);
  const [biweeklyPackages, setBiweeklyPackages] = useLocalStorage<MonthlyPackage[]>('biweeklyPackages', initialBiweeklyPackages);
  const [employees, setEmployees] = useLocalStorage<Employee[]>('employees', initialEmployees);
  const [appointments, setAppointments] = useLocalStorage<Appointment[]>('appointments', [
      { id: 'appt1', petId: 'p1', clientId: '1', date: new Date().toISOString().split('T')[0], time: '10:00', services: ['Banho', 'Tosa'], origin: 'Recepção', isPackage: false, status: 'Aguardando' },
      { id: 'appt2', petId: 'p3', clientId: '1', date: new Date().toISOString().split('T')[0], time: '11:00', services: ['Banho'], origin: 'Táxi', isPackage: true, status: 'No Canil' },
      { id: 'appt3', petId: 'p2', clientId: '2', date: '2024-08-01', time: '14:00', services: ['Banho'], origin: 'Recepção', isPackage: true, status: 'Concluído' },
      { id: 'appt4', petId: 'p1', clientId: '1', date: '2024-08-02', time: '09:00', services: ['Banho', 'Tosa Higiênica'], origin: 'Recepção', isPackage: false, status: 'Aguardando' },
      { id: 'appt5', petId: 'p2', clientId: '2', date: new Date().toISOString().split('T')[0], time: '09:30', services: ['Banho'], origin: 'Recepção', isPackage: true, status: 'Cancelado' },
  ]);

  // Modal State
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isPetModalOpen, setIsPetModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isServiceOrderModalOpen, setIsServiceOrderModalOpen] = useState(false);
  const [isPetDetailModalOpen, setIsPetDetailModalOpen] = useState(false);
  const [isPetIdCardModalOpen, setIsPetIdCardModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isMonthlyPackageModalOpen, setIsMonthlyPackageModalOpen] = useState(false);
  const [isBiweeklyPackageModalOpen, setIsBiweeklyPackageModalOpen] = useState(false);
  const [isPackageDetailModalOpen, setIsPackageDetailModalOpen] = useState(false);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [isAttendanceActionModalOpen, setIsAttendanceActionModalOpen] = useState(false);
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [viewingServiceOrder, setViewingServiceOrder] = useState<ServiceOrder | null>(null);
  const [isNewResponsibleFromPetForm, setIsNewResponsibleFromPetForm] = useState(false);
  const [isNewPackageModalOpen, setIsNewPackageModalOpen] = useState(false);
  const [isServiceOrderEditModalOpen, setIsServiceOrderEditModalOpen] = useState(false);

  // Flow State
  const [walkinPet, setWalkinPet] = useState<Pet | null>(null);
  const [isWalkinPetSelectionModalOpen, setIsWalkinPetSelectionModalOpen] = useState(false);
  const [walkinServiceType, setWalkinServiceType] = useState<'avulso' | 'register_bath' | 'new_package' | null>(null);
  const [packageTypeForWalkin, setPackageTypeForWalkin] = useState<'pacote_mensal' | 'pacote_quinzenal' | null>(null);
  const [isRegisterPackageBathModalOpen, setIsRegisterPackageBathModalOpen] = useState(false);
  const [activePackageForBathRegistration, setActivePackageForBathRegistration] = useState<MonthlyPackage | null>(null);
  const [petCreationContext, setPetCreationContext] = useState<'walkin' | null>(null);
  
  // NEW STATES FOR ATTENDANCE WORKFLOW
  const [attendanceModalStep, setAttendanceModalStep] = useState<'main' | 'method_selection'>('main');
  const [selectedServiceTypeForMethod, setSelectedServiceTypeForMethod] = useState<'avulso' | 'new_package' | null>(null);
  const [tempUploadFile, setTempUploadFile] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [serviceOrderInitialScheduled, setServiceOrderInitialScheduled] = useState<'sim' | 'encaixe'>('sim');

  // Notification State
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  // Confirmation Modal State
  const [confirmationModal, setConfirmationModal] = useState({
    isOpen: false,
    title: '',
    message: '' as React.ReactNode,
    onConfirm: () => {},
    confirmText: 'Excluir',
    confirmButtonClass: 'bg-red-600 hover:bg-red-700',
  });

  // Public Form State
  const [publicPetId, setPublicPetId] = useState<string | null>(null);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
      // Simple client-side auth state
      return sessionStorage.getItem('isLoggedIn') === 'true';
  });

  // Editing and Viewing State
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [editingServiceOrder, setEditingServiceOrder] = useState<ServiceOrder | null>(null);
  const [isServiceOrderReadOnly, setIsServiceOrderReadOnly] = useState(false);
  const [editingMonthlyPackage, setEditingMonthlyPackage] = useState<MonthlyPackage | null>(null);
  const [isPackageReadOnly, setIsPackageReadOnly] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [editingHistoryItem, setEditingHistoryItem] = useState<ServiceOrder | null>(null);
  
  const [selectedPetForHistory, setSelectedPetForHistory] = useState<Pet | null>(null);
  const [selectedPetForServiceOrder, setSelectedPetForServiceOrder] = useState<Pet | null>(null);
  const [selectedPetForMonthlyPackage, setSelectedPetForMonthlyPackage] = useState<Pet | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [serviceOrderType, setServiceOrderType] = useState<ServiceOrder['serviceType']>('avulso');
  const [selectedPackage, setSelectedPackage] = useState<MonthlyPackage | null>(null);
  const [defaultOwnerIdForPetForm, setDefaultOwnerIdForPetForm] = useState<string | undefined>(undefined);

  // Theme State
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light');

  // Logo State
  const [logoUrl, setLogoUrl] = useLocalStorage<string | null>('logoUrl', null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // System Initialization (unchanged)
  useEffect(() => {
      const unknownClient = clients.find(c => c.id === SYSTEM_CLIENT_ID);
      if (!unknownClient) {
          setClients(prev => [...prev, {
              id: SYSTEM_CLIENT_ID,
              name: 'Cliente Não Identificado',
              phone: '00000000000',
              email: 'nao_identificado@sistema.com',
              address: 'N/A',
              cpf: '000.000.000-00'
          }]);
      }

      const unknownPet = pets.find(p => p.id === SYSTEM_PET_ID);
      if (!unknownPet) {
          setPets(prev => [...prev, {
              id: SYSTEM_PET_ID,
              rg: 'SYS-UNK',
              name: 'Pet Não Identificado',
              species: 'Outro',
              breed: 'SRD',
              birthDate: new Date().toISOString().split('T')[0],
              ownerId: SYSTEM_CLIENT_ID,
              age: 'Desconhecida',
              size: 'Médio',
              sex: 'Macho',
              color: 'N/A'
          }]);
      }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('form') === 'health' && params.get('petId')) {
        setPublicPetId(params.get('petId'));
    }
  }, []);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };
  
  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoUrl(e.target?.result as string);
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  const showNotification = (message: string, type: 'success' | 'error') => {
      setNotification({ message, type });
  };

  const openModal = (setter: React.Dispatch<React.SetStateAction<boolean>>) => setter(true);
  const closeModal = (setter: React.Dispatch<React.SetStateAction<boolean>>) => setter(false);

  const handleLogin = () => {
      setIsAuthenticated(true);
      sessionStorage.setItem('isLoggedIn', 'true');
  };

  const handleLogout = () => {
      setIsAuthenticated(false);
      sessionStorage.removeItem('isLoggedIn');
  }
  
  // Handlers
  const handleSaveClient = (clientData: Omit<Client, 'id'> | Client) => {
    const isNew = !('id' in clientData);
    let savedClient: Client;
    if (isNew) {
        savedClient = { ...clientData, id: Date.now().toString() };
        setClients(prev => [...prev, savedClient]);
    } else {
        savedClient = clientData as Client;
        setClients(prev => prev.map(c => c.id === savedClient.id ? savedClient : c));
    }
    setEditingClient(null);
    showNotification('Cliente salvo com sucesso!', 'success');

    if (isNewResponsibleFromPetForm) {
        setIsNewResponsibleFromPetForm(false);
        closeModal(setIsClientModalOpen);
        setDefaultOwnerIdForPetForm(savedClient.id); 
        openModal(setIsPetDetailModalOpen);
    } else {
        closeModal(setIsClientModalOpen);
        if (isNew) {
            setDefaultOwnerIdForPetForm(savedClient.id);
            setEditingPet(null);
            openModal(setIsPetDetailModalOpen);
        }
    }
  };
  
  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    openModal(setIsClientModalOpen);
  };

  const handleDeleteClient = (clientId: string) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Excluir Cliente',
      message: 'Tem certeza que deseja excluir este cliente? Todos os pets, históricos e agendamentos associados serão removidos permanentemente.',
      confirmText: 'Excluir Tudo',
      confirmButtonClass: 'bg-red-600 hover:bg-red-700',
      onConfirm: () => {
        // Identify pets to delete to cleanup associated data
        const clientPets = pets.filter(p => p.ownerId === clientId);
        const clientPetIds = clientPets.map(p => p.id);

        setClients(prev => prev.filter(c => c.id !== clientId));
        setPets(prev => prev.filter(p => p.ownerId !== clientId));
        
        // Cascading deletes
        setAppointments(prev => prev.filter(a => a.clientId !== clientId));
        setServiceOrders(prev => prev.filter(so => !clientPetIds.includes(so.petId)));
        setMonthlyPackages(prev => prev.filter(p => !clientPetIds.includes(p.petId)));
        setBiweeklyPackages(prev => prev.filter(p => !clientPetIds.includes(p.petId)));
        setProcedures(prev => prev.filter(p => !clientPetIds.includes(p.petId)));
        
        showNotification('Cliente e dados associados excluídos com sucesso.', 'success');
      }
    });
  };
  
   const handleSavePet = (petData: NewPet | Pet) => {
    let savedPet: Pet;
    if ('id' in petData) {
        savedPet = petData as Pet;
        setPets(prev => prev.map(p => p.id === savedPet.id ? savedPet : p));
    } else {
        savedPet = {
            ...petData,
            id: `p${Date.now()}`,
            rg: `PET-${Math.floor(Math.random() * 90000) + 10000}`
        };
        setPets(prev => [...prev, savedPet]);
    }
    setEditingPet(null);
    setDefaultOwnerIdForPetForm(undefined);
    closeModal(setIsPetDetailModalOpen);
    showNotification('Pet salvo com sucesso!', 'success');

    if (petCreationContext === 'walkin') {
        handlePetSelectedForWalkin(savedPet);
        setPetCreationContext(null);
    }
  };

  const handleEditPet = (pet: Pet) => {
    setEditingPet(pet);
    openModal(setIsPetDetailModalOpen);
  };

  const handleDeletePet = (petId: string) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Excluir Pet',
      message: 'Tem certeza que deseja excluir este pet? Histórico e agendamentos serão removidos.',
      onConfirm: () => {
        setPets(prev => prev.filter(p => p.id !== petId));
        setAppointments(prev => prev.filter(a => a.petId !== petId));
        setServiceOrders(prev => prev.filter(so => so.petId !== petId));
        setMonthlyPackages(prev => prev.filter(p => p.petId !== petId));
        setBiweeklyPackages(prev => prev.filter(p => p.petId !== petId));
        setProcedures(prev => prev.filter(p => p.petId !== petId));
        showNotification('Pet excluído com sucesso.', 'success');
      }
    });
  };

  const handleShowPetHistory = (pet: Pet) => {
    setSelectedPetForHistory(pet);
  };
  
  const handleSaveProduct = (productData: Omit<Product, 'id'> | Product) => {
    if ('id' in productData) {
        setProducts(prev => prev.map(p => p.id === productData.id ? productData : p));
    } else {
        setProducts(prev => [...prev, { ...productData, id: `prod${Date.now()}` }]);
    }
    setEditingProduct(null);
    closeModal(setIsProductModalOpen);
    showNotification('Produto salvo com sucesso!', 'success');
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    openModal(setIsProductModalOpen);
  };
  
  const handleDeleteProduct = (productId: string) => {
    setConfirmationModal({
        isOpen: true,
        title: 'Excluir Produto',
        message: 'Tem certeza que deseja excluir este produto do estoque?',
        onConfirm: () => {
            setProducts(prev => prev.filter(p => p.id !== productId));
            showNotification('Produto excluído', 'success');
        }
    });
  };
  
  const handleSaveService = (serviceData: Omit<Service, 'id'> | Service) => {
    if ('id' in serviceData) {
        setServices(prev => prev.map(s => s.id === serviceData.id ? serviceData : s));
    } else {
        setServices(prev => [...prev, { ...serviceData, id: `serv${Date.now()}` }]);
    }
    setEditingService(null);
    closeModal(setIsServiceModalOpen);
    showNotification('Serviço salvo com sucesso!', 'success');
  };

  const handleEditService = (service: Service) => {
    setEditingService(service);
    openModal(setIsServiceModalOpen);
  };

  const handleDeleteService = (serviceId: string) => {
    setConfirmationModal({
        isOpen: true,
        title: 'Excluir Serviço',
        message: 'Tem certeza que deseja excluir este serviço?',
        onConfirm: () => {
            setServices(prev => prev.filter(s => s.id !== serviceId));
            showNotification('Serviço excluído', 'success');
        }
    });
  };

  const handleSaveServiceOrder = (serviceOrder: ServiceOrder) => {
      setServiceOrders(prev => {
          const existingIndex = prev.findIndex(so => so.id === serviceOrder.id);
          if (existingIndex > -1) {
              return prev.map((so, index) => index === existingIndex ? serviceOrder : so);
          } else {
              return [...prev, serviceOrder];
          }
      });
      
      // Update or create corresponding Appointment logic
      setAppointments(prev => {
          const existingApptIndex = prev.findIndex(a => a.petId === serviceOrder.petId && a.date === serviceOrder.date && !a.isPackage);
          if (existingApptIndex > -1) {
              return prev.map((a, i) => i === existingApptIndex ? {
                  ...a,
                  time: serviceOrder.time,
                  services: Object.keys(serviceOrder.estheticServices).filter(k => serviceOrder.estheticServices[k as keyof typeof serviceOrder.estheticServices]),
                  origin: serviceOrder.taxiDog ? 'Táxi' : 'Recepção'
              } : a);
          } else {
              const newAppt: Appointment = {
                  id: `appt-so-${serviceOrder.id}`,
                  petId: serviceOrder.petId,
                  clientId: pets.find(p => p.id === serviceOrder.petId)?.ownerId || '',
                  date: serviceOrder.date,
                  time: serviceOrder.time,
                  services: Object.keys(serviceOrder.estheticServices).filter(k => serviceOrder.estheticServices[k as keyof typeof serviceOrder.estheticServices]),
                  origin: serviceOrder.taxiDog ? 'Táxi' : 'Recepção',
                  isPackage: serviceOrder.serviceType.includes('pacote'),
                  status: serviceOrder.scheduled === 'encaixe' ? 'No Canil' : 'Aguardando', 
                  employeeId: serviceOrder.employeeId
              };
              return [...prev, newAppt];
          }
      });

      closeModal(setIsServiceOrderModalOpen);
      setEditingServiceOrder(null);
      showNotification('Ordem de Serviço salva com sucesso!', 'success');
  };

  const handleDeleteServiceOrder = (serviceOrderId: string) => {
    setConfirmationModal({
        isOpen: true,
        title: 'Excluir Ordem de Serviço',
        message: 'Tem certeza que deseja excluir esta Ordem de Serviço? O registro financeiro (se houver) não será afetado automaticamente.',
        onConfirm: () => {
            setServiceOrders(prev => prev.filter(so => so.id !== serviceOrderId));
            showNotification('O.S. excluída', 'success');
        }
    });
  };
    
  const handleSaveExpense = (expenseData: Omit<Expense, 'id'> | Expense) => {
      if ('id' in expenseData) {
          setExpenses(prev => prev.map(e => e.id === expenseData.id ? expenseData : e));
      } else {
          setExpenses(prev => [...prev, { ...expenseData, id: `exp${Date.now()}` }]);
      }
      setEditingExpense(null);
      closeModal(setIsExpenseModalOpen);
      showNotification('Despesa salva com sucesso!', 'success');
  };

  const handleEditExpense = (expense: Expense) => {
      setEditingExpense(expense);
      openModal(setIsExpenseModalOpen);
  };
  
  const handleDeleteExpense = (expenseId: string) => {
    setConfirmationModal({
        isOpen: true,
        title: 'Excluir Despesa',
        message: 'Tem certeza que deseja excluir esta despesa?',
        onConfirm: () => {
            setExpenses(prev => prev.filter(e => e.id !== expenseId));
            showNotification('Despesa excluída', 'success');
        }
    });
  };
  
  const handleSaveMonthlyPackage = (packageData: Omit<MonthlyPackage, 'id' | 'petId'>, type: 'mensal' | 'quinzenal') => {
    let savedPackage: MonthlyPackage;
    const status = 'ativo';

    if (editingMonthlyPackage) {
        savedPackage = { ...editingMonthlyPackage, ...packageData };
        if (type === 'mensal') {
            setMonthlyPackages(prev => prev.map(p => p.id === editingMonthlyPackage.id ? savedPackage : p));
        } else {
            setBiweeklyPackages(prev => prev.map(p => p.id === editingMonthlyPackage.id ? savedPackage : p));
        }
    } else if (selectedPetForMonthlyPackage) {
        savedPackage = {
            ...packageData,
            id: `pkg${Date.now()}`,
            petId: selectedPetForMonthlyPackage.id,
            status: status
        };
        if (type === 'mensal') {
            setMonthlyPackages(prev => [...prev, savedPackage]);
        } else {
            setBiweeklyPackages(prev => [...prev, savedPackage]);
        }
    } else { return; }

    const pet = pets.find(p => p.id === savedPackage.petId);
    if (pet && savedPackage.status === 'ativo') {
        const bathDates = [savedPackage.bath1, savedPackage.bath2, savedPackage.bath3, savedPackage.bath4].filter(Boolean);
        setAppointments(prevApps => {
            const newApps = [...prevApps];
            bathDates.forEach((date, index) => {
                const existingAppIndex = newApps.findIndex(a => a.petId === savedPackage.petId && a.date === date && a.isPackage === true);
                if (existingAppIndex === -1) {
                    newApps.push({
                        id: `appt-pkg-${savedPackage.id}-${index}-${Date.now()}`,
                        petId: savedPackage.petId,
                        clientId: pet.ownerId,
                        date: date,
                        time: savedPackage.scheduleTime || '09:00',
                        services: ['Banho de Pacote'],
                        origin: savedPackage.taxiDog === 'sim' ? 'Táxi' : 'Recepção',
                        isPackage: true,
                        status: 'Aguardando',
                        notes: `Banho ${index + 1} do Pacote`
                    });
                } else {
                     const existingApp = newApps[existingAppIndex];
                     if (!['Finalizado', 'Concluído'].includes(existingApp.status)) {
                        newApps[existingAppIndex] = { ...existingApp, time: savedPackage.scheduleTime || existingApp.time, origin: savedPackage.taxiDog === 'sim' ? 'Táxi' : 'Recepção' };
                     }
                }
            });
            return newApps;
        });
    }

    setEditingMonthlyPackage(null);
    closeModal(setIsMonthlyPackageModalOpen);
    closeModal(setIsBiweeklyPackageModalOpen);
    showNotification('Pacote salvo com sucesso!', 'success');
  };
  
  const handleEditPackage = (pkg: MonthlyPackage, type: 'mensal' | 'quinzenal') => {
      setEditingMonthlyPackage(pkg);
      const petForPackage = pets.find(p => p.id === pkg.petId);
      if(petForPackage) {
          setSelectedPetForMonthlyPackage(petForPackage);
          if (type === 'quinzenal') {
            openModal(setIsBiweeklyPackageModalOpen);
          } else {
            openModal(setIsMonthlyPackageModalOpen);
          }
      }
  };
  
  const handleCancelPackage = (packageId: string) => {
    setConfirmationModal({
        isOpen: true,
        title: 'Cancelar Pacote',
        message: 'Tem certeza que deseja cancelar (inativar) este pacote? O histórico permanecerá.',
        confirmText: 'Inativar',
        confirmButtonClass: 'bg-orange-600 hover:bg-orange-700',
        onConfirm: () => {
            setMonthlyPackages(prev => prev.map(p => p.id === packageId ? { ...p, status: 'inativo' } : p));
            setBiweeklyPackages(prev => prev.map(p => p.id === packageId ? { ...p, status: 'inativo' } : p));
            closeModal(setIsPackageDetailModalOpen);
            showNotification('Pacote cancelado (inativado) com sucesso.', 'success');
        }
    });
  };

  const handleSaveAppointment = (data: {
      appointmentData: Omit<Appointment, 'id' | 'petId' | 'clientId' | 'isPackage' | 'status'>,
      clientData: Omit<Client, 'id'> | Client,
      petData: Omit<Pet, 'id' | 'rg' | 'ownerId'> | Pet,
  }) => {
      let finalClientId = ('id' in data.clientData) ? data.clientData.id : '';
      if (!finalClientId) {
          const newClient = { ...data.clientData, id: `c${Date.now()}`};
          setClients(prev => [...prev, newClient]);
          finalClientId = newClient.id;
      }

      let finalPetId = ('id' in data.petData) ? data.petData.id : '';
      if (!finalPetId) {
          const newPet: Pet = {
              ...(data.petData as NewPet),
              id: `p${Date.now()}`,
              rg: `PET-${Math.floor(Math.random() * 90000) + 10000}`,
              ownerId: finalClientId,
          };
          setPets(prev => [...prev, newPet]);
          finalPetId = newPet.id;
      }
      
      let apptToSave: Appointment;
      if (selectedAppointment) {
          apptToSave = {
              ...selectedAppointment,
              ...data.appointmentData,
              clientId: finalClientId,
              petId: finalPetId
          };
          setAppointments(prev => prev.map(a => a.id === apptToSave.id ? apptToSave : a));
          setSelectedAppointment(null); // Clear editing state
      } else {
          apptToSave = {
              ...data.appointmentData,
              id: `appt${Date.now()}`,
              petId: finalPetId,
              clientId: finalClientId,
              isPackage: false,
              status: 'Aguardando',
          };
          setAppointments(prev => [...prev, apptToSave]);
      }
      
      closeModal(setIsAppointmentModalOpen);
      showNotification('Agendamento salvo com sucesso!', 'success');
  };

  const handleDeleteAppointment = (appointmentId: string) => {
      setConfirmationModal({
        isOpen: true,
        title: 'Excluir Agendamento',
        message: 'Tem certeza que deseja excluir este agendamento?',
        onConfirm: () => {
            setAppointments(prev => prev.filter(a => a.id !== appointmentId));
            showNotification('Agendamento excluído com sucesso!', 'success');
        }
      });
  };

  const handleUpdateAppointmentStatus = (appointmentId: string, status: Appointment['status']) => {
    setAppointments(prev => prev.map(a => a.id === appointmentId ? { ...a, status } : a));
  };

  const handleUpdateAppointmentEmployee = (appointmentId: string, employeeId: string) => {
    setAppointments(prev => prev.map(a => a.id === appointmentId ? { ...a, employeeId } : a));
    const appt = appointments.find(a => a.id === appointmentId);
    if (appt) {
        setServiceOrders(prev => prev.map(so => 
            (so.petId === appt.petId && so.date === appt.date) 
            ? { ...so, employeeId } 
            : so
        ));
    }
  };
  
  const handleOpenWalkinModal = (type: 'avulso' | 'register_bath' | 'new_package', packageType?: 'pacote_mensal' | 'pacote_quinzenal') => {
      if (type === 'avulso' || type === 'new_package') {
          setAttendanceModalStep('method_selection');
          setSelectedServiceTypeForMethod(type);
          if(packageType) setPackageTypeForWalkin(packageType);
      } else {
          setWalkinServiceType(type);
          closeModal(setIsAttendanceActionModalOpen);
          openModal(setIsWalkinPetSelectionModalOpen);
      }
  };

  const handleInputMethodSelection = (method: 'manual' | 'digital') => {
      if (method === 'manual') {
          setWalkinServiceType(selectedServiceTypeForMethod);
          setTempUploadFile(null);
          closeModal(setIsAttendanceActionModalOpen);
          setAttendanceModalStep('main');
          openModal(setIsWalkinPetSelectionModalOpen);
      } else {
          if (fileInputRef.current) {
              fileInputRef.current.click();
          }
      }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
              setTempUploadFile(e.target?.result as string);
              setWalkinServiceType(selectedServiceTypeForMethod);
              closeModal(setIsAttendanceActionModalOpen);
              setAttendanceModalStep('main');
              openModal(setIsWalkinPetSelectionModalOpen);
          };
          reader.readAsDataURL(file);
      }
  };
  
  const handlePetSelectedForWalkin = (pet: Pet) => {
      setWalkinPet(pet);
      closeModal(setIsWalkinPetSelectionModalOpen);
      
      if (walkinServiceType === 'avulso') {
          if (tempUploadFile) {
              // Create Service Order with Attachment immediately
              const newServiceOrder: ServiceOrder = {
                  id: `so${Date.now()}`,
                  petId: pet.id,
                  date: new Date().toISOString().split('T')[0],
                  time: new Date().toTimeString().substring(0, 5),
                  scheduled: 'encaixe',
                  deliveryForecast: '',
                  price: 0, // Pending check
                  paymentMethod: 'dinheiro', // Default
                  paidOnDelivery: false,
                  taxiDog: false,
                  petAge: pet.age,
                  petSize: pet.size,
                  ownerCpf: clients.find(c => c.id === pet.ownerId)?.cpf || '',
                  serviceType: 'avulso',
                  attachment: tempUploadFile,
                  attachments: [tempUploadFile],
                  // Defaults
                  skin: 'integra', coat: 'integros', ears: 'integros', eyes: 'integros', generalAppearanceNotes: 'Digitalizado',
                  vaccineUpToDate: 'em_dia', vaccineCardPresented: false, dewormed: false, parasites: 'nao', careNotes: '',
                  estheticServices: { banho: false, hidratacao: false, tonalizacao: false, desembolo: false, retiradaCarrapichos: false, tosaHigienica: false, tosaMaquina: false, tosaRaspada: false, tosaBebe: false, tosaTesoura: false, corteUnha: false, limpezaOuvidos: false, escovacaoDentaria: false, perfume: false, gravataLaco: false },
                  hairLength: null, pawGrooming: null, earGrooming: null, snoutGrooming: null, headGrooming: null, tailGrooming: null, estheticServicesNotes: 'Atendimento criado via foto/digitalização.'
              };
              setServiceOrders(prev => [...prev, newServiceOrder]);
              
              // Create Appointment
              const newAppointment: Appointment = {
                  id: `appt${Date.now()}`,
                  petId: pet.id,
                  clientId: pet.ownerId,
                  date: newServiceOrder.date,
                  time: newServiceOrder.time,
                  services: ['Atendimento Digitalizado'],
                  origin: 'Recepção',
                  isPackage: false,
                  status: 'No Canil',
                  notes: 'Verificar arquivo anexo.'
              };
              setAppointments(prev => [...prev, newAppointment]);
              setTempUploadFile(null);
              showNotification('Atendimento digitalizado criado com sucesso! Verifique o histórico.', 'success');
          } else {
              // Manual flow
              setSelectedPetForServiceOrder(pet);
              setServiceOrderType('avulso');
              setServiceOrderInitialScheduled('encaixe'); // Set to Encaixe for manual walk-in
              setEditingServiceOrder(null);
              openModal(setIsServiceOrderModalOpen);
          }
      } else if (walkinServiceType === 'register_bath') {
          const allPackages = [...monthlyPackages, ...biweeklyPackages];
          const existingPackage = allPackages.find(p => p.petId === pet.id && p.status === 'ativo');
          if (existingPackage) {
              setActivePackageForBathRegistration(existingPackage);
              openModal(setIsRegisterPackageBathModalOpen);
          } else {
              showNotification('Erro: Este pet não possui um pacote ativo para registrar um banho.', 'error');
          }
      } else if (walkinServiceType === 'new_package') {
          if (tempUploadFile) {
              // Create Package with Attachment immediately
              const newPackage: MonthlyPackage = {
                  id: `pkg${Date.now()}`,
                  petId: pet.id,
                  value: 0, // Pending check
                  paymentDay: '05', // Default
                  firstBathPaid: 'nao',
                  paymentMethod: 'dinheiro',
                  additionalServices: { desembolo: { active: false }, tosa: { active: false } },
                  taxiDog: 'nao',
                  vaccination: 'em_dia',
                  dewormed: 'sim',
                  parasiteControl: 'em_dia',
                  weekDay: 'ter', // Default
                  scheduleTime: '',
                  bath1: '', bath2: '', bath3: '', bath4: '',
                  renewalDate: '',
                  contractDate: new Date().toISOString().split('T')[0],
                  attachment: tempUploadFile,
                  status: 'ativo'
              };
              if (packageTypeForWalkin === 'pacote_mensal') {
                  setMonthlyPackages(prev => [...prev, newPackage]);
              } else {
                  setBiweeklyPackages(prev => [...prev, newPackage]);
              }
              setTempUploadFile(null);
              showNotification('Pacote digitalizado criado com sucesso! Verifique o histórico.', 'success');
          } else {
              // Manual Flow
              setSelectedPetForMonthlyPackage(pet);
              setEditingMonthlyPackage(null);
              if (packageTypeForWalkin === 'pacote_quinzenal') {
                openModal(setIsBiweeklyPackageModalOpen);
              } else {
                openModal(setIsMonthlyPackageModalOpen);
              }
          }
      }
  };

  const handleRegisterPackageBath = (pkg: MonthlyPackage, details: RegisterPackageBathDetails) => {
    const totalExtraPrice = (details.desembolo ? details.desemboloPrice : 0) + (details.tosa ? details.tosaPrice : 0) + (details.taxiDog ? details.taxiDogPrice : 0);
    const pet = pets.find(p => p.id === pkg.petId);
    if (!pet) {
        showNotification('Erro: Pet não encontrado!', 'error');
        return;
    }
    const owner = clients.find(c => c.id === pet.ownerId);

    // 1. Create Service Order
    const serviceOrder: ServiceOrder = {
        id: `so${Date.now()}`,
        petId: pkg.petId,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().substring(0, 5),
        serviceType: pkg.bath3 ? 'pacote_mensal' : 'pacote_quinzenal',
        price: totalExtraPrice,
        estheticServices: {
            banho: true,
            desembolo: details.desembolo,
            tosaMaquina: details.tosa,
            hidratacao: false, tonalizacao: false, retiradaCarrapichos: false, tosaHigienica: false,
            tosaRaspada: false, tosaBebe: false, tosaTesoura: false, corteUnha: true,
            limpezaOuvidos: true, escovacaoDentaria: false, perfume: true, gravataLaco: true,
        },
        estheticServicesNotes: `Banho referente ao pacote. ${details.notes}`,
        scheduled: 'encaixe',
        deliveryForecast: '',
        paymentMethod: pkg.paymentMethod,
        paidOnDelivery: totalExtraPrice > 0 ? false : true,
        taxiDog: details.taxiDog,
        taxiDogPrice: details.taxiDogPrice,
        petAge: pet.age || '',
        petSize: pet.size || 'Pequeno',
        ownerCpf: owner?.cpf || '',
        skin: 'integra', coat: 'integros', ears: 'integros', eyes: 'integros', generalAppearanceNotes: '',
        vaccineUpToDate: 'em_dia', vaccineCardPresented: false, dewormed: false, parasites: 'nao', careNotes: '',
        hairLength: null, pawGrooming: null, earGrooming: null, snoutGrooming: null, headGrooming: null, tailGrooming: null,
    };
    setServiceOrders(prev => [...prev, serviceOrder]);

    // 2. Create Appointment
    const appointmentServices = ['Banho de Pacote'];
    if (details.desembolo) appointmentServices.push('Desembolo Extra');
    if (details.tosa) appointmentServices.push('Tosa Extra');

    const newAppointment: Appointment = {
      id: `appt-pkg-${Date.now()}`,
      petId: pkg.petId,
      clientId: pet.ownerId || '',
      date: serviceOrder.date,
      time: serviceOrder.time,
      services: appointmentServices,
      origin: details.taxiDog ? 'Táxi' : 'Recepção',
      isPackage: true,
      status: 'No Canil',
      notes: serviceOrder.estheticServicesNotes,
    };
    setAppointments(prev => [...prev, newAppointment]);
    
    // 3. Create Sale if needed
    if (totalExtraPrice > 0) {
        const saleItems: SaleItem[] = [];
        if (details.desembolo && details.desemboloPrice > 0) {
            saleItems.push({ id: `serv-desembolo-${Date.now()}`, name: 'Desembolo Extra (Pacote)', quantity: 1, unitPrice: details.desemboloPrice, type: 'service' });
        }
        if (details.tosa && details.tosaPrice > 0) {
            saleItems.push({ id: `serv-tosa-${Date.now()}`, name: 'Tosa Extra (Pacote)', quantity: 1, unitPrice: details.tosaPrice, type: 'service' });
        }
        if (details.taxiDog && details.taxiDogPrice > 0) {
            saleItems.push({ id: `serv-taxi-${Date.now()}`, name: 'Táxi Dog (Pacote)', quantity: 1, unitPrice: details.taxiDogPrice, type: 'service' });
        }
        
        if(saleItems.length > 0) {
            const newSale: Sale = {
                id: `sale-pkg-${Date.now()}`,
                date: serviceOrder.date,
                clientId: pet.ownerId,
                petId: pet.id,
                paymentMethod: pkg.paymentMethod === 'dinheiro' ? 'dinheiro' : 'cartao_credito', // Defaulting for simplicity, ideal to ask
                total: totalExtraPrice,
                items: saleItems,
            };
            setSales(prev => [...prev, newSale]);
        }
    }

    // 4. Update Package History & Status
    const today = new Date().toISOString().split('T')[0];
    const newHistory: ExtraServiceRecord[] = [];
    if (details.desembolo) {
        newHistory.push({ date: today, service: 'desembolo' });
    }
    if (details.tosa) {
        newHistory.push({ date: today, service: 'tosa' });
    }

    // Check if this is the last bath
    const isMonthly = monthlyPackages.some(p => p.id === pkg.id);
    let isLastBath = false;
    if (isMonthly) {
        if (pkg.bath4 === today) isLastBath = true;
    } else {
        if (pkg.bath2 === today) isLastBath = true;
    }

    const updatedPackage = {
        ...pkg,
        extraServicesHistory: [...(pkg.extraServicesHistory || []), ...newHistory],
        status: isLastBath ? 'concluido' as const : pkg.status
    };

    if (isMonthly) {
        setMonthlyPackages(prev => prev.map(p => p.id === pkg.id ? updatedPackage : p));
    } else {
        setBiweeklyPackages(prev => prev.map(p => p.id === pkg.id ? updatedPackage : p));
    }

    closeModal(setIsRegisterPackageBathModalOpen);
    showNotification(`Banho registrado! ${isLastBath ? 'Pacote concluído.' : ''}`, 'success');
  };
  
  const handleSavePetHealthInfo = (petId: string, data: PetHealthInfoSaveData) => {
    setPets(prevPets => 
      prevPets.map(p => 
        p.id === petId ? { 
            ...p, 
            healthInfo: { ...data.healthInfo, lastUpdated: new Date().toISOString() }, 
            observations: data.observations, 
            uploadedFiles: data.uploadedFiles 
        } : p
      )
    );
    showNotification('Informações de saúde salvas com sucesso!', 'success');
  };

  const handleDeletePetHealthInfo = (petId: string) => {
    setConfirmationModal({
        isOpen: true,
        title: 'Apagar Ficha de Saúde',
        message: 'Tem certeza que deseja apagar TODAS as informações de saúde, observações e arquivos deste pet? Esta ação não pode ser desfeita.',
        confirmText: 'Apagar Tudo',
        onConfirm: () => {
            setPets(prevPets => 
                prevPets.map(p => 
                    p.id === petId ? { 
                        ...p, 
                        healthInfo: {}, 
                        observations: '', 
                        uploadedFiles: [] 
                    } : p
                )
            );
            showNotification('Informações de saúde removidas.', 'success');
        }
    });
  };

  const handleShareServiceOrderToWhatsApp = (serviceOrderId: string) => {
    const serviceOrder = serviceOrders.find(so => so.id === serviceOrderId);
    if (!serviceOrder) return;
    const pet = pets.find(p => p.id === serviceOrder.petId);
    if (!pet) return;

    const owner = clients.find(c => c.id === pet.ownerId);

    const serviceNames = Object.entries(serviceOrder.estheticServices)
        .filter(([, value]) => value)
        .map(([key]) => key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()))
        .join(', ');

    const date = formatDate(serviceOrder.date);

    let message = `*Olá, ${owner?.name || ''}!* 👋\n\n`;
    message += `Segue o resumo da Ordem de Serviço para o(a) *${pet.name}* do dia ${date}.\n\n`;
    message += `*Serviços:* ${serviceNames || 'Não especificado'}\n`;
    if (serviceOrder.estheticServicesNotes) {
        message += `*Observações:* ${serviceOrder.estheticServicesNotes}\n`;
    }
    message += `*Valor Total:* ${formatCurrency(serviceOrder.price)}\n\n`;
    message += `Agradecemos a preferência!\n*Mãe de Pet*`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleShareHealthInfoLink = (petId: string) => {
    const url = `${window.location.origin}${window.location.pathname}?form=health&petId=${petId}`;
    navigator.clipboard.writeText(url).then(() => {
        showNotification('Link copiado para a área de transferência!', 'success');
    }, (err) => {
        console.error('Could not copy text: ', err);
        showNotification('Erro ao copiar link.', 'error');
    });
  };

  const handleViewContract = (item: ServiceOrder | MonthlyPackage) => {
      if ('serviceType' in item) { // It's a ServiceOrder
          setViewingServiceOrder(null); // Close summary modal if open
          setEditingServiceOrder(item);
          setIsServiceOrderReadOnly(true);
          openModal(setIsServiceOrderModalOpen);
      } else { // It's a MonthlyPackage
          closeModal(setIsPackageDetailModalOpen);
          setSelectedPetForMonthlyPackage(pets.find(p => p.id === item.petId) || null);
          setEditingMonthlyPackage(item);
          setIsPackageReadOnly(true);
          const type = item.bath3 ? 'mensal' : 'quinzenal';
          if (type === 'mensal') {
              openModal(setIsMonthlyPackageModalOpen);
          } else {
              openModal(setIsBiweeklyPackageModalOpen);
          }
      }
  };

  const handleSaveEmployee = (employeeData: Omit<Employee, 'id'> | Employee) => {
    if ('id' in employeeData) {
        setEmployees(prev => prev.map(e => e.id === employeeData.id ? employeeData : e));
    } else {
        setEmployees(prev => [...prev, { ...employeeData, id: `emp${Date.now()}` }]);
    }
    setEditingEmployee(null);
    closeModal(setIsEmployeeModalOpen);
    showNotification('Funcionário salvo com sucesso!', 'success');
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    openModal(setIsEmployeeModalOpen);
  };

  const handleDeleteEmployee = (employeeId: string) => {
    setConfirmationModal({
        isOpen: true,
        title: 'Excluir Funcionário',
        message: 'Tem certeza que deseja excluir este funcionário?',
        onConfirm: () => {
            setEmployees(prev => prev.filter(e => e.id !== employeeId));
            showNotification('Funcionário excluído.', 'success');
        }
    });
  };

  const handleEditServiceOrder = (so: ServiceOrder) => {
      setEditingHistoryItem(so);
      openModal(setIsServiceOrderEditModalOpen);
  };

  const handleSaveHistoryServiceOrder = (updatedOrder: ServiceOrder) => {
      setServiceOrders(prev => prev.map(so => so.id === updatedOrder.id ? updatedOrder : so));
      setEditingHistoryItem(null);
      closeModal(setIsServiceOrderEditModalOpen);
      showNotification('Atendimento atualizado com sucesso!', 'success');
  };

  const handleSaveSale = (saleData: Omit<Sale, 'id'>) => {
      // 1. Save Sale
      const newSale = { ...saleData, id: `sale-${Date.now()}` };
      setSales(prev => [...prev, newSale]);

      // 2. Deduct Inventory
      setProducts(prevProducts => {
          const updatedProducts = [...prevProducts];
          saleData.items.forEach(item => {
              if (item.type === 'product') {
                  const productIndex = updatedProducts.findIndex(p => p.id === item.id);
                  if (productIndex > -1) {
                      updatedProducts[productIndex] = {
                          ...updatedProducts[productIndex],
                          quantityInStock: Math.max(0, updatedProducts[productIndex].quantityInStock - item.quantity)
                      };
                  }
              }
          });
          return updatedProducts;
      });
      showNotification('Venda realizada com sucesso!', 'success');
  };


  if (publicPetId) {
    const pet = pets.find(p => p.id === publicPetId);
    const owner = pet ? clients.find(c => c.id === pet.ownerId) : null;
    if (!pet || !owner) {
        return (
            <div className="min-h-screen bg-light dark:bg-dark-bg flex items-center justify-center p-4">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-600">Erro</h1>
                    <p>Pet não encontrado ou link inválido.</p>
                </div>
            </div>
        );
    }
    return <PublicHealthFormView pet={pet} owner={owner} onSave={handleSavePetHealthInfo} />;
  }

  // Authentication Guard
  if (!isAuthenticated) {
      return <Login onLogin={handleLogin} />;
  }

  const renderView = () => {
    switch (currentView) {
      case View.Dashboard: return <DashboardView appointments={appointments} pets={pets} clients={clients} openAppointmentModal={() => { setSelectedAppointment(null); setServiceOrderInitialScheduled('sim'); openModal(setIsAppointmentModalOpen); }} onEdit={(appt) => { setSelectedAppointment(appt); openModal(setIsAppointmentModalOpen); }} onDelete={handleDeleteAppointment} onPetClick={handleShowPetHistory} />;
      case View.Clients: return <ClientsView clients={clients} onEdit={handleEditClient} onDelete={handleDeleteClient} onAdd={() => { setEditingClient(null); openModal(setIsClientModalOpen); }} />;
      case View.Pets: return <PetsView pets={pets} clients={clients} onHistory={handleShowPetHistory} onEdit={handleEditPet} onDelete={handleDeletePet} onAdd={() => { setEditingPet(null); setDefaultOwnerIdForPetForm(undefined); openModal(setIsPetDetailModalOpen); }} onIdCard={(pet) => { setEditingPet(pet); openModal(setIsPetIdCardModalOpen); }} />;
      case View.Inventory: return <InventoryView products={products} onEdit={handleEditProduct} onDelete={handleDeleteProduct} onAdd={() => { setEditingProduct(null); openModal(setIsProductModalOpen); }} onBarcodeScanned={(code) => { setEditingProduct(null); openModal(setIsProductModalOpen); /* logic to prefill SKU can go here if state passed */ }}/>;
      case View.Finance: return <FinanceView sales={sales} expenses={expenses} clients={clients} pets={pets} onAddExpense={() => { setEditingExpense(null); openModal(setIsExpenseModalOpen); }} onEditExpense={handleEditExpense} onDeleteExpense={handleDeleteExpense} />;
      case View.Services: return <ServicesView services={services} onEdit={handleEditService} onDelete={handleDeleteService} onAdd={() => { setEditingService(null); openModal(setIsServiceModalOpen); }} />;
      case View.Atendimento: return <AtendimentoView appointments={appointments} pets={pets} clients={clients} serviceOrders={serviceOrders} monthlyPackages={monthlyPackages} biweeklyPackages={biweeklyPackages} onUpdateStatus={handleUpdateAppointmentStatus} onNewAttendance={() => { setAttendanceModalStep('main'); openModal(setIsAttendanceActionModalOpen); }} onPetClick={handleShowPetHistory} onEditServiceOrder={handleEditServiceOrder} />;
      case View.Gestao: return <GestaoView serviceOrders={serviceOrders} appointments={appointments} sales={sales} monthlyPackages={monthlyPackages} biweeklyPackages={biweeklyPackages}/>;
      case View.Packages: return <PackagesView monthlyPackages={monthlyPackages} biweeklyPackages={biweeklyPackages} pets={pets} clients={clients} onEdit={handleEditPackage} onView={(pkg) => { setSelectedPackage(pkg); openModal(setIsPackageDetailModalOpen); }} />;
      case View.Calendario: return <CalendarioView appointments={appointments} monthlyPackages={[...monthlyPackages, ...biweeklyPackages]} pets={pets} onPetClick={handleShowPetHistory}/>;
      case View.Employees: return <EmployeesView employees={employees} onEdit={handleEditEmployee} onDelete={handleDeleteEmployee} onAdd={() => { setEditingEmployee(null); openModal(setIsEmployeeModalOpen); }} />;
      case View.WorkInProgress: return <WorkInProgressView appointments={appointments} pets={pets} employees={employees} serviceOrders={serviceOrders} monthlyPackages={monthlyPackages} biweeklyPackages={biweeklyPackages} onUpdateStatus={handleUpdateAppointmentStatus} onUpdateEmployee={handleUpdateAppointmentEmployee} onEditServiceOrder={handleEditServiceOrder} />;
      case View.ServiceHistory: return <ServiceHistoryView serviceOrders={serviceOrders} pets={pets} clients={clients} employees={employees} />;
      case View.Sales: return <SalesView products={products} services={services} clients={clients} pets={pets} onSaveSale={handleSaveSale} />;
      default: return <DashboardView appointments={appointments} pets={pets} clients={clients} openAppointmentModal={() => openModal(setIsAppointmentModalOpen)} onEdit={(appt) => { setSelectedAppointment(appt); openModal(setIsAppointmentModalOpen); }} onDelete={handleDeleteAppointment} onPetClick={handleShowPetHistory} />;
    }
  };
  
  return (
    <div className={`flex h-screen bg-light dark:bg-dark-bg ${theme}`}>
      <Sidebar 
        currentView={currentView} 
        setCurrentView={(view) => { setSelectedPetForHistory(null); setCurrentView(view); }} 
        theme={theme}
        toggleTheme={toggleTheme}
        logoUrl={logoUrl}
        onLogoUpload={handleLogoUpload}
        onLogout={handleLogout}
      />
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        {notification && <Notification message={notification.message} type={notification.type} onClose={() => setNotification(null)} />}
        
        {selectedPetForHistory ? (
          <PetHistory 
            pet={selectedPetForHistory} 
            onClose={() => setSelectedPetForHistory(null)} 
            clients={clients} 
            serviceOrders={serviceOrders} 
            monthlyPackages={[...monthlyPackages, ...biweeklyPackages]} 
            openServiceOrderModal={() => { setSelectedPetForServiceOrder(selectedPetForHistory); setServiceOrderType('avulso'); setEditingServiceOrder(null); setServiceOrderInitialScheduled('encaixe'); openModal(setIsServiceOrderModalOpen); }} 
            openNewPackageModal={() => { setSelectedPetForMonthlyPackage(selectedPetForHistory); openModal(setIsNewPackageModalOpen); }} 
            onDeleteServiceOrder={handleDeleteServiceOrder} 
            onOpenServiceOrderDetail={(so) => setViewingServiceOrder(so)} 
            onOpenPackageDetail={(pkg) => { setSelectedPackage(pkg); openModal(setIsPackageDetailModalOpen); }}
            onRegisterPackageBath={() => {
              const allPackages = [...monthlyPackages, ...biweeklyPackages];
              const existingPackage = allPackages.find(p => p.petId === selectedPetForHistory.id && p.status === 'ativo');
              if (existingPackage) {
                  setWalkinPet(selectedPetForHistory);
                  setActivePackageForBathRegistration(existingPackage);
                  openModal(setIsRegisterPackageBathModalOpen);
              } else {
                  showNotification('Erro: Este pet não possui um pacote ativo para registrar um banho.', 'error');
              }
            }}
            onSaveHealthInfo={handleSavePetHealthInfo}
            onDeleteHealthInfo={handleDeletePetHealthInfo}
            onShareServiceOrder={handleShareServiceOrderToWhatsApp}
            onShareHealthInfoLink={handleShareHealthInfoLink}
            onEditServiceOrder={handleEditServiceOrder}
            onSaveHistoryOrder={handleSaveHistoryServiceOrder}
          />
        ) : (
          renderView()
        )}
      </main>

      {/* Modals */}
      <Modal isOpen={isClientModalOpen} onClose={() => {
        closeModal(setIsClientModalOpen); 
        if (isNewResponsibleFromPetForm) {
            setIsNewResponsibleFromPetForm(false);
            openModal(setIsPetDetailModalOpen);
        }
      }} title={editingClient ? "Editar Cliente" : "Novo Cliente"}>
        <ClientForm onSave={handleSaveClient} onCancel={() => {
            closeModal(setIsClientModalOpen); 
            if (isNewResponsibleFromPetForm) {
                setIsNewResponsibleFromPetForm(false);
                openModal(setIsPetDetailModalOpen);
            }
        }} client={editingClient} />
      </Modal>

      <Modal isOpen={isProductModalOpen} onClose={() => closeModal(setIsProductModalOpen)} title={editingProduct ? "Editar Produto" : "Novo Produto"}>
        <ProductForm onSave={handleSaveProduct} onCancel={() => closeModal(setIsProductModalOpen)} product={editingProduct} />
      </Modal>
      
       <Modal isOpen={isServiceModalOpen} onClose={() => closeModal(setIsServiceModalOpen)} title={editingService ? "Editar Serviço" : "Novo Serviço"}>
        <ServiceForm onSave={handleSaveService} onCancel={() => closeModal(setIsServiceModalOpen)} service={editingService} />
      </Modal>
       
      <Modal isOpen={isServiceOrderModalOpen} onClose={() => { closeModal(setIsServiceOrderModalOpen); setEditingServiceOrder(null); setIsServiceOrderReadOnly(false); }} title={isServiceOrderReadOnly ? `Visualizar O.S. - ${selectedPetForServiceOrder?.name || editingServiceOrder?.petId}` :`Ordem de Serviço - ${selectedPetForServiceOrder?.name}`} size="5xl">
         {(selectedPetForServiceOrder || editingServiceOrder) && <ServiceOrderForm 
            pet={selectedPetForServiceOrder || pets.find(p=> p.id === editingServiceOrder!.petId)!} 
            owner={clients.find(c=> c.id === (selectedPetForServiceOrder?.ownerId || pets.find(p=> p.id === editingServiceOrder!.petId)!.ownerId))} 
            onSave={handleSaveServiceOrder} 
            onCancel={() => { closeModal(setIsServiceOrderModalOpen); setEditingServiceOrder(null); setIsServiceOrderReadOnly(false); }} 
            serviceType={serviceOrderType} 
            serviceOrder={editingServiceOrder}
            employees={employees}
            isReadOnly={isServiceOrderReadOnly}
            initialScheduled={serviceOrderInitialScheduled}
          />}
      </Modal>
      
      <Modal isOpen={isPetDetailModalOpen} onClose={() => { closeModal(setIsPetDetailModalOpen); setDefaultOwnerIdForPetForm(undefined); }} title={editingPet ? "Editar Pet" : "Novo Pet"} size="3xl">
          <PetDetailForm 
            pet={editingPet} 
            clients={clients} 
            defaultOwnerId={defaultOwnerIdForPetForm}
            onSave={handleSavePet} 
            onCancel={() => { closeModal(setIsPetDetailModalOpen); setDefaultOwnerIdForPetForm(undefined); }}
            onAddNewResponsible={() => { 
                closeModal(setIsPetDetailModalOpen);
                setIsNewResponsibleFromPetForm(true);
                setEditingClient(null);
                openModal(setIsClientModalOpen);
            }}
            onGenerateIdCard={() => {
                if (editingPet) {
                    setEditingPet(editingPet); // Make sure the pet is selected
                    closeModal(setIsPetDetailModalOpen);
                    openModal(setIsPetIdCardModalOpen);
                }
            }}
          />
      </Modal>

       <Modal isOpen={isPetIdCardModalOpen} onClose={() => closeModal(setIsPetIdCardModalOpen)} title={`Carteirinha - ${editingPet?.name}`} size="md">
        {editingPet && <PetIdCard pet={editingPet} owner={clients.find(c => c.id === editingPet.ownerId)} logoUrl={logoUrl}/>}
      </Modal>

      <Modal isOpen={isExpenseModalOpen} onClose={() => closeModal(setIsExpenseModalOpen)} title={editingExpense ? "Editar Despesa" : "Nova Despesa"}>
          <ExpenseForm expense={editingExpense} onSave={handleSaveExpense} onCancel={() => closeModal(setIsExpenseModalOpen)} />
      </Modal>
      
      <Modal isOpen={isMonthlyPackageModalOpen} onClose={() => { closeModal(setIsMonthlyPackageModalOpen); setEditingMonthlyPackage(null); setIsPackageReadOnly(false); }} title={editingMonthlyPackage ? `${isPackageReadOnly ? 'Visualizar' : 'Editar'} Pacote Mensal - ${selectedPetForMonthlyPackage?.name}` :`Contratar Pacote Mensal - ${selectedPetForMonthlyPackage?.name}`} size="4xl">
        {selectedPetForMonthlyPackage && <MonthlyPackageForm pet={selectedPetForMonthlyPackage} owner={clients.find(c => c.id === selectedPetForMonthlyPackage.ownerId)} monthlyPackage={editingMonthlyPackage} onSave={(pkgData) => handleSaveMonthlyPackage(pkgData, 'mensal')} onCancel={() => { closeModal(setIsMonthlyPackageModalOpen); setEditingMonthlyPackage(null); setIsPackageReadOnly(false); }} isReadOnly={isPackageReadOnly} />}
      </Modal>

      <Modal isOpen={isBiweeklyPackageModalOpen} onClose={() => { closeModal(setIsBiweeklyPackageModalOpen); setEditingMonthlyPackage(null); setIsPackageReadOnly(false); }} title={editingMonthlyPackage ? `${isPackageReadOnly ? 'Visualizar' : 'Editar'} Pacote Quinzenal - ${selectedPetForMonthlyPackage?.name}` :`Contratar Pacote Quinzenal - ${selectedPetForMonthlyPackage?.name}`} size="4xl">
        {selectedPetForMonthlyPackage && <BiweeklyPackageForm pet={selectedPetForMonthlyPackage} owner={clients.find(c => c.id === selectedPetForMonthlyPackage.ownerId)} monthlyPackage={editingMonthlyPackage} onSave={(pkgData) => handleSaveMonthlyPackage(pkgData, 'quinzenal')} onCancel={() => { closeModal(setIsBiweeklyPackageModalOpen); setEditingMonthlyPackage(null); setIsPackageReadOnly(false); }} isReadOnly={isPackageReadOnly} />}
      </Modal>

      <Modal isOpen={isPackageDetailModalOpen} onClose={() => closeModal(setIsPackageDetailModalOpen)} title="Detalhes do Pacote" size="2xl">
        {selectedPackage && pets.find(p => p.id === selectedPackage.petId) && 
            <PackageDetailModal 
                pkg={selectedPackage}
                pet={pets.find(p => p.id === selectedPackage.petId)!}
                owner={clients.find(c => c.id === pets.find(p => p.id === selectedPackage.petId)!.ownerId)}
                serviceOrders={serviceOrders}
                onClose={() => closeModal(setIsPackageDetailModalOpen)}
                onCancelPackage={handleCancelPackage}
                onEdit={(pkg) => {
                    closeModal(setIsPackageDetailModalOpen);
                    const type = pkg.bath3 ? 'mensal' : 'quinzenal';
                    handleEditPackage(pkg, type);
                }}
                onViewContract={handleViewContract}
            />
        }
      </Modal>
      
       <Modal isOpen={isAppointmentModalOpen} onClose={() => closeModal(setIsAppointmentModalOpen)} title={selectedAppointment ? "Editar Agendamento" : "Novo Agendamento"} size="4xl">
        <AppointmentForm 
            clients={clients}
            pets={pets}
            onSave={handleSaveAppointment}
            onCancel={() => closeModal(setIsAppointmentModalOpen)}
            appointment={selectedAppointment}
        />
      </Modal>
      
      <Modal isOpen={!!viewingServiceOrder} onClose={() => setViewingServiceOrder(null)} title="Detalhes da Ordem de Serviço" size="2xl">
        {viewingServiceOrder && <ServiceOrderDetail serviceOrder={viewingServiceOrder} onViewContract={handleViewContract} />}
      </Modal>

      <Modal isOpen={isEmployeeModalOpen} onClose={() => closeModal(setIsEmployeeModalOpen)} title={editingEmployee ? "Editar Funcionário" : "Novo Funcionário"}>
        <EmployeeForm employee={editingEmployee} onSave={handleSaveEmployee} onCancel={() => closeModal(setIsEmployeeModalOpen)} />
      </Modal>

      <Modal isOpen={isServiceOrderEditModalOpen} onClose={() => closeModal(setIsServiceOrderEditModalOpen)} title="Editar Atendimento Realizado" size="2xl">
          {editingHistoryItem && pets.find(p => p.id === editingHistoryItem.petId) && (
              <ServiceOrderEditModal 
                serviceOrder={editingHistoryItem}
                pet={pets.find(p => p.id === editingHistoryItem.petId)!}
                employees={employees}
                onSave={handleSaveHistoryServiceOrder}
                onClose={() => closeModal(setIsServiceOrderEditModalOpen)}
              />
          )}
      </Modal>

        {/* --- NOVO FLUXO DE ATENDIMENTO MODALS --- */}
        <Modal isOpen={isAttendanceActionModalOpen} onClose={() => closeModal(setIsAttendanceActionModalOpen)} title={attendanceModalStep === 'main' ? "Novo Atendimento" : "Como deseja preencher?"}>
            {attendanceModalStep === 'main' ? (
                <div className="text-center space-y-4">
                    <p>Qual o tipo de atendimento?</p>
                    <div className="flex flex-col md:flex-row justify-center space-y-2 md:space-y-0 md:space-x-4">
                        <button onClick={() => handleOpenWalkinModal('avulso')} className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors w-full md:w-auto">
                            Serviço Avulso
                        </button>
                        <button onClick={() => handleOpenWalkinModal('register_bath')} className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors w-full md:w-auto">
                            Registrar Banho de Pacote
                        </button>
                        <button onClick={() => {
                            setAttendanceModalStep('main'); // Reset
                            setSelectedPetForHistory(null); // Reset generic selection
                            openModal(setIsNewPackageModalOpen);
                            closeModal(setIsAttendanceActionModalOpen);
                        }} className="px-6 py-3 bg-secondary text-white rounded-lg hover:bg-secondary/90 transition-colors w-full md:w-auto">
                            Novo Pacote
                        </button>
                    </div>
                </div>
            ) : (
                <div className="text-center space-y-4">
                    <p>Escolha o método de entrada:</p>
                    <div className="flex flex-col md:flex-row justify-center space-y-2 md:space-y-0 md:space-x-4">
                        <button onClick={() => handleInputMethodSelection('manual')} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full md:w-auto flex items-center justify-center">
                            <EditIcon className="w-5 h-5 mr-2" />
                            Preencher Manualmente
                        </button>
                        <button onClick={() => handleInputMethodSelection('digital')} className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors w-full md:w-auto flex items-center justify-center">
                            <CameraIcon className="w-5 h-5 mr-2" />
                            Digitalizar / Foto
                        </button>
                        <input 
                            type="file" 
                            accept="image/*,application/pdf" 
                            className="hidden" 
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                        />
                    </div>
                    <button onClick={() => setAttendanceModalStep('main')} className="mt-4 text-sm text-gray-500 hover:underline">Voltar</button>
                </div>
            )}
        </Modal>

         <Modal isOpen={isNewPackageModalOpen} onClose={() => closeModal(setIsNewPackageModalOpen)} title={`Novo Pacote`}>
            <div className="text-center space-y-4">
                <p>Qual tipo de pacote deseja criar?</p>
                <div className="flex justify-center space-x-4">
                     <button onClick={() => {
                        closeModal(setIsNewPackageModalOpen);
                        handleOpenWalkinModal('new_package', 'pacote_mensal');
                        openModal(setIsAttendanceActionModalOpen); // Go to method selection
                    }} className="px-6 py-3 bg-secondary text-white rounded-lg hover:bg-secondary/90 transition-colors">
                        Pacote Mensal
                    </button>
                    <button onClick={() => {
                        closeModal(setIsNewPackageModalOpen);
                        handleOpenWalkinModal('new_package', 'pacote_quinzenal');
                        openModal(setIsAttendanceActionModalOpen); // Go to method selection
                    }} className="px-6 py-3 bg-secondary/80 text-white rounded-lg hover:bg-secondary/70 transition-colors">
                        Pacote Quinzenal
                    </button>
                </div>
            </div>
        </Modal>

        <Modal isOpen={isWalkinPetSelectionModalOpen} onClose={() => closeModal(setIsWalkinPetSelectionModalOpen)} title="Selecionar Pet para Atendimento">
            <PetSelectionSearch 
              pets={pets} 
              clients={clients} 
              onSelect={handlePetSelectedForWalkin}
              onAddNewPet={() => {
                  setPetCreationContext('walkin');
                  closeModal(setIsWalkinPetSelectionModalOpen);
                  setEditingPet(null);
                  openModal(setIsPetDetailModalOpen);
              }}
              onScan={() => setIsScannerOpen(true)}
            />
        </Modal>
        
        <Modal isOpen={isRegisterPackageBathModalOpen} onClose={() => closeModal(setIsRegisterPackageBathModalOpen)} title={`Registrar Banho de Pacote: ${walkinPet?.name}`}>
            {activePackageForBathRegistration && walkinPet &&
                <RegisterPackageBathForm 
                    pkg={activePackageForBathRegistration}
                    pet={walkinPet}
                    onRegister={handleRegisterPackageBath}
                    onCancel={() => closeModal(setIsRegisterPackageBathModalOpen)}
                />
            }
        </Modal>

        <ScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} onScan={(code) => {
            // Logic to find pet by scanned code (e.g., RG)
            const pet = pets.find(p => p.rg === code);
            if (pet) {
                handlePetSelectedForWalkin(pet);
            } else {
                showNotification(`Nenhum pet encontrado com o código: ${code}`, 'error');
            }
            setIsScannerOpen(false);
        }} />

      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={() => setConfirmationModal({ ...confirmationModal, isOpen: false })}
        onConfirm={confirmationModal.onConfirm}
        title={confirmationModal.title}
        message={confirmationModal.message}
        confirmText={confirmationModal.confirmText}
        confirmButtonClass={confirmationModal.confirmButtonClass}
      />

    </div>
  );
};
