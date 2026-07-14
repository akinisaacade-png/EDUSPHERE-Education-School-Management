import React, { useState } from 'react';
import { BadgeDollarSign, Plus, Download, Search, CheckCircle, AlertCircle, X, CreditCard } from 'lucide-react';
import { FeeInvoice, Student } from '../types';
import { jsPDF } from 'jspdf';

interface FinanceModuleProps {
  invoices: FeeInvoice[];
  students: Student[];
  onRecordPayment: (invoiceId: string, amount: number, paymentMethod: string) => void;
  onAddInvoice: (invoice: any) => void;
}

export default function FinanceModule({
  invoices,
  students,
  onRecordPayment,
  onAddInvoice
}: FinanceModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Pay drawer state
  const [selectedInvoice, setSelectedInvoice] = useState<FeeInvoice | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>('Credit Card');

  // Add Invoice drawer state
  const [isAddInvoiceOpen, setIsAddInvoiceOpen] = useState(false);
  const [newInvoice, setNewInvoice] = useState({
    studentId: students[0]?.id || '',
    amount: 1500,
    paidAmount: 0,
    dueDate: '2026-09-01',
    term: 'Term 1'
  });

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || 'Unknown Student';
  const getStudentAdmission = (id: string) => students.find(s => s.id === id)?.admissionNo || 'N/A';

  const filteredInvoices = invoices.filter(invoice => {
    const studentName = getStudentName(invoice.studentId).toLowerCase();
    const admissionNo = getStudentAdmission(invoice.studentId).toLowerCase();
    const invoiceId = invoice.id.toLowerCase();
    const matchesSearch = studentName.includes(searchQuery.toLowerCase()) || 
                          admissionNo.includes(searchQuery.toLowerCase()) ||
                          invoiceId.includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // PDF Generator for Receipt
  const generateReceiptPdf = (invoice: FeeInvoice) => {
    const doc = new jsPDF();
    const studentName = getStudentName(invoice.studentId);
    
    // Header Logo/Band
    doc.setFillColor(10, 19, 48);
    doc.rect(0, 0, 210, 35, 'F');
    doc.setFillColor(244, 194, 76);
    doc.rect(0, 35, 210, 2, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Times', 'italic');
    doc.setFontSize(22);
    doc.text('EduSphere Academy Financial Office', 15, 18);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('OFFICIAL PAYMENT RECEIPT & INVOICE', 15, 25);

    // Metadata Student details
    doc.setFillColor(240, 244, 248);
    doc.rect(15, 45, 180, 42, 'F');

    doc.setTextColor(10, 19, 48);
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'bold');
    doc.text('Invoice Ref:', 20, 52);
    doc.setFont('Helvetica', 'normal');
    doc.text(`#${invoice.id}`, 50, 52);

    doc.setFont('Helvetica', 'bold');
    doc.text('Student Name:', 20, 60);
    doc.setFont('Helvetica', 'normal');
    doc.text(studentName, 50, 60);

    doc.setFont('Helvetica', 'bold');
    doc.text('Admission ID:', 20, 68);
    doc.setFont('Helvetica', 'normal');
    doc.text(getStudentAdmission(invoice.studentId), 50, 68);

    doc.setFont('Helvetica', 'bold');
    doc.text('Billed Term:', 20, 76);
    doc.setFont('Helvetica', 'normal');
    doc.text(invoice.term || 'Term 1', 50, 76);

    doc.setFont('Helvetica', 'bold');
    doc.text('Date Issued:', 115, 52);
    doc.setFont('Helvetica', 'normal');
    doc.text(invoice.dueDate, 145, 52);

    doc.setFont('Helvetica', 'bold');
    doc.text('Billed Amount:', 115, 60);
    doc.setFont('Helvetica', 'normal');
    doc.text(`$${(invoice.amount !== undefined ? invoice.amount : invoice.totalAmount || 0).toLocaleString()}`, 145, 60);

    doc.setFont('Helvetica', 'bold');
    doc.text('Amount Paid:', 115, 68);
    doc.setFont('Helvetica', 'normal');
    doc.text(`$${(invoice.paidAmount !== undefined ? invoice.paidAmount : invoice.amountPaid || 0).toLocaleString()}`, 145, 68);

    doc.setFont('Helvetica', 'bold');
    doc.text('Status:', 115, 76);
    doc.setFont('Helvetica', 'bold');
    doc.text(invoice.status.toUpperCase(), 145, 76);

    // Ledger Summary Box
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, 95, 180, 30);
    doc.setFontSize(11);
    doc.setFont('Helvetica', 'bold');
    doc.text('BALANCE DUE NOW:', 20, 105);
    doc.text(`$${invoice.balance.toLocaleString()}`, 100, 105);

    doc.setFontSize(9);
    doc.setFont('Helvetica', 'normal');
    doc.text('All payments must be completed prior to examination rosters release.', 20, 118);

    doc.text('Finance Bursar signature: _______________________', 15, 145);
    doc.text('Date Issued: 2026-07-09', 125, 145);

    doc.save(`Invoice_Receipt_${invoice.id}.pdf`);
  };

  const exportLedgerStatementToPDF = () => {
    const doc = new jsPDF();
    
    // Header Logo/Band
    doc.setFillColor(10, 19, 48);
    doc.rect(0, 0, 210, 35, 'F');
    doc.setFillColor(244, 194, 76);
    doc.rect(0, 35, 210, 2, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Times', 'italic');
    doc.setFontSize(22);
    doc.text('EduSphere Academy Financial Office', 15, 18);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('LEDGER INVOICES STATEMENT REPORT', 15, 25);

    doc.setTextColor(10, 19, 48);
    doc.setFontSize(12);
    doc.setFont('Helvetica', 'bold');
    doc.text('Accounts Receivable & Fee Ledger Statement', 15, 48);
    
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Generated Date: ${new Date().toLocaleDateString()}`, 15, 53);
    doc.text(`Current Filter: ${statusFilter} Invoices`, 150, 53);

    // Table Headers
    doc.setFillColor(230, 235, 245);
    doc.rect(15, 58, 180, 8, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.text('Invoice Ref', 18, 63);
    doc.text('Student Name', 45, 63);
    doc.text('Term', 95, 63);
    doc.text('Billed Amount', 120, 63);
    doc.text('Paid', 145, 63);
    doc.text('Balance', 165, 63);
    doc.text('Status', 185, 63);

    doc.setFont('Helvetica', 'normal');
    let currentY = 71;
    let totalBilled = 0;
    let totalOutstanding = 0;

    filteredInvoices.forEach((inv) => {
      if (currentY > 270) {
        doc.addPage();
        // Page header reprint
        doc.setFillColor(10, 19, 48);
        doc.rect(0, 0, 210, 20, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('Times', 'italic');
        doc.setFontSize(14);
        doc.text('EduSphere Academy Financial Office', 15, 12);
        
        doc.setTextColor(10, 19, 48);
        doc.setFillColor(230, 235, 245);
        doc.rect(15, 25, 180, 8, 'F');
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);
        doc.text('Invoice Ref', 18, 30);
        doc.text('Student Name', 45, 30);
        doc.text('Term', 95, 30);
        doc.text('Billed Amount', 120, 30);
        doc.text('Paid', 145, 30);
        doc.text('Balance', 165, 30);
        doc.text('Status', 185, 30);
        doc.setFont('Helvetica', 'normal');
        currentY = 38;
      }

      const name = getStudentName(inv.studentId);
      const trimmedName = name.length > 20 ? name.substring(0, 18) + '..' : name;
      const billed = inv.amount !== undefined ? inv.amount : inv.totalAmount || 0;
      const paid = inv.paidAmount !== undefined ? inv.paidAmount : inv.amountPaid || 0;
      totalBilled += billed;
      totalOutstanding += inv.balance;

      doc.text(`#${inv.id}`, 18, currentY);
      doc.text(trimmedName, 45, currentY);
      doc.text(inv.term || 'Term 1', 95, currentY);
      doc.text(`$${billed.toLocaleString()}`, 120, currentY);
      doc.text(`$${paid.toLocaleString()}`, 145, currentY);
      doc.text(`$${inv.balance.toLocaleString()}`, 165, currentY);
      doc.text(inv.status.toUpperCase(), 185, currentY);

      currentY += 8;
    });

    // Summary block
    doc.setDrawColor(200, 200, 200);
    doc.line(15, currentY, 195, currentY);
    currentY += 8;

    doc.setFont('Helvetica', 'bold');
    doc.text('Total Aggregated Billed Amount:', 60, currentY);
    doc.text(`$${totalBilled.toLocaleString()}`, 165, currentY);
    currentY += 6;
    doc.text('Total Aggregated Outstanding Balance:', 60, currentY);
    doc.text(`$${totalOutstanding.toLocaleString()}`, 165, currentY);

    currentY += 15;
    doc.setFontSize(7);
    doc.setFont('Helvetica', 'normal');
    doc.text('Certified by Institutional Finance Bursar Department.', 15, currentY);
    doc.text('Date Exported: ' + new Date().toLocaleString(), 120, currentY);

    doc.save(`Financial_Ledger_Statement_${statusFilter}.pdf`);
  };

  const handleRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    onRecordPayment(selectedInvoice.id, paymentAmount, paymentMethod);
    setSelectedInvoice(null);
    setPaymentAmount(0);
  };

  const handleCreateInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddInvoice({
      studentId: newInvoice.studentId,
      amount: newInvoice.amount,
      paidAmount: newInvoice.paidAmount,
      balance: newInvoice.amount - newInvoice.paidAmount,
      dueDate: newInvoice.dueDate,
      status: newInvoice.paidAmount >= newInvoice.amount ? 'Paid' : newInvoice.paidAmount > 0 ? 'Partial' : 'Overdue',
      term: newInvoice.term
    });
    setIsAddInvoiceOpen(false);
  };

  return (
    <div className="space-y-6" id="finance-module-container">
      
      {/* Filters & creation controllers */}
      <div className="bg-navy-800 border border-navy-600 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-60">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search invoices by student name or ref..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-navy-950 border border-navy-600 rounded-xl py-2 pl-9 pr-4 text-xs text-white"
            />
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-400 font-mono font-medium">FILTER STATUS:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-navy-950 border border-navy-600 rounded-xl px-2.5 py-1.5 text-xs text-white cursor-pointer"
            >
              <option value="All">All Invoices</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Unpaid">Unpaid</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={exportLedgerStatementToPDF}
            className="px-4 py-2 bg-navy-900 border border-navy-600 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-md"
            title="Download Invoice Ledger (PDF)"
          >
            <Download className="h-4 w-4 text-rose-400" />
            Download Ledger Report
          </button>
          
          <button
            onClick={() => setIsAddInvoiceOpen(true)}
            className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
          >
            <Plus className="h-4 w-4" />
            Create Invoice Fee
          </button>
        </div>
      </div>

      {/* Ledger Table lists */}
      <div className="bg-navy-800 border border-navy-600 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-navy-600 bg-navy-900/60 text-slate-400 text-xs font-mono uppercase tracking-wider">
                <th className="p-4">Invoice Ref</th>
                <th className="p-4">Student & Admission</th>
                <th className="p-4">Billed Term</th>
                <th className="p-4">Billed Amount</th>
                <th className="p-4">Outstanding Bal</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Ledger actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-600/40">
              {filteredInvoices.map(inv => (
                <tr key={inv.id} className="hover:bg-navy-850/20 transition-colors">
                  <td className="p-4 font-mono text-xs text-slate-400">#{inv.id}</td>
                  <td className="p-4">
                    <div>
                      <p className="font-semibold text-white">{getStudentName(inv.studentId)}</p>
                      <span className="text-[10px] text-slate-400 font-mono">Admission ID: {getStudentAdmission(inv.studentId)}</span>
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-slate-300">{inv.term || 'Term 1'}</td>
                  <td className="p-4 font-semibold font-mono text-white">${(inv.amount !== undefined ? inv.amount : inv.totalAmount || 0).toLocaleString()}</td>
                  <td className="p-4 font-semibold font-mono text-gold-400">${inv.balance.toLocaleString()}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      inv.status === 'Paid' ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' :
                      inv.status === 'Partial' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20' :
                      'bg-red-400/10 text-red-400 border border-red-400/20'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {inv.balance > 0 && (
                        <button
                          onClick={() => {
                            setSelectedInvoice(inv);
                            setPaymentAmount(inv.balance);
                          }}
                          className="px-3 py-1 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          Pay
                        </button>
                      )}
                      <button
                        onClick={() => generateReceiptPdf(inv)}
                        className="p-1.5 bg-navy-900 border border-navy-600 text-slate-400 hover:text-white rounded-lg transition"
                        title="Download Invoice Ledger (PDF)"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 text-xs">
                    No matching invoices found in billing directories.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECORD PAYMENT DRAWER */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <form onSubmit={handleRecordSubmit} className="bg-navy-900 border border-navy-600 rounded-2xl max-w-sm w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-navy-600 pb-2">
              <h3 className="font-serif text-base font-bold text-white flex items-center gap-1.5">
                <BadgeDollarSign className="h-5 w-5 text-gold-400" />
                Record Student Payment
              </h3>
              <button type="button" onClick={() => setSelectedInvoice(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="bg-navy-950 rounded-xl p-3 border border-navy-600/40 text-slate-300">
              <p>Student: <strong>{getStudentName(selectedInvoice.studentId)}</strong></p>
              <p>Invoice Outstanding: <strong>${selectedInvoice.balance.toLocaleString()}</strong></p>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2 text-white"
              >
                <option value="Credit Card">Credit Card</option>
                <option value="Bank Transfer">Bank Transfer / EFT</option>
                <option value="Cash">Cash Receipt</option>
                <option value="Check">Physical Check</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Enter Amount to Pay ($) *</label>
              <input
                type="number"
                min="1"
                max={selectedInvoice.balance}
                required
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(parseInt(e.target.value) || 0)}
                className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2 font-mono text-white focus:outline-none focus:border-gold-400"
              />
            </div>

            <div className="flex gap-2 justify-end pt-3 border-t border-navy-600">
              <button type="button" onClick={() => setSelectedInvoice(null)} className="px-3.5 py-1.5 bg-navy-800 rounded-lg text-white">Cancel</button>
              <button type="submit" className="px-4 py-1.5 bg-gold-400 text-navy-950 rounded-lg font-bold">Process Payment</button>
            </div>
          </form>
        </div>
      )}

      {/* CREATE INVOICE MODAL */}
      {isAddInvoiceOpen && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <form onSubmit={handleCreateInvoiceSubmit} className="bg-navy-900 border border-navy-600 rounded-2xl max-w-sm w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-navy-600 pb-2">
              <h3 className="font-serif text-base font-bold text-white">Create New Invoice Fee</h3>
              <button type="button" onClick={() => setIsAddInvoiceOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Select Student Register *</label>
              <select
                value={newInvoice.studentId}
                onChange={(e) => setNewInvoice({ ...newInvoice, studentId: e.target.value })}
                className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2 text-white"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.admissionNo})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Billed Term</label>
                <select
                  value={newInvoice.term}
                  onChange={(e) => setNewInvoice({ ...newInvoice, term: e.target.value })}
                  className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2 text-white"
                >
                  <option value="Term 1">Term 1</option>
                  <option value="Term 2">Term 2</option>
                  <option value="Term 3">Term 3</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Due Date *</label>
                <input
                  type="date"
                  required
                  value={newInvoice.dueDate}
                  onChange={(e) => setNewInvoice({ ...newInvoice, dueDate: e.target.value })}
                  className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2 text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Billed Amount ($) *</label>
              <input
                type="number"
                min="100"
                required
                value={newInvoice.amount}
                onChange={(e) => setNewInvoice({ ...newInvoice, amount: parseInt(e.target.value) || 0 })}
                className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2 font-mono text-white"
              />
            </div>

            <div className="flex gap-2 justify-end pt-3 border-t border-navy-600">
              <button type="button" onClick={() => setIsAddInvoiceOpen(false)} className="px-3.5 py-1.5 bg-navy-800 rounded-lg text-white">Cancel</button>
              <button type="submit" className="px-4 py-1.5 bg-gold-400 text-navy-950 rounded-lg font-bold">Issue Invoice</button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
