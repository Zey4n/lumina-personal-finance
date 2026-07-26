import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { formatPHP } from './storage';

export function exportToCSV(transactions, monthFilter = 'All') {
  const filtered = monthFilter === 'All'
    ? transactions
    : transactions.filter(t => t.date.startsWith(monthFilter));

  const headers = ['ID', 'Date', 'Title', 'Category', 'Type', 'Amount (PHP ₱)', 'Status', 'Notes'];
  
  const rows = filtered.map(t => [
    t.id,
    t.date,
    `"${t.title.replace(/"/g, '""')}"`,
    `"${t.category.replace(/"/g, '""')}"`,
    t.type,
    t.amount.toFixed(2),
    t.status,
    `"${(t.notes || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' 
    + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Lumina_Report_PHP_${monthFilter || 'All'}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToPDF(transactions, monthFilter = 'All') {
  const doc = new jsPDF();
  
  const filtered = monthFilter === 'All'
    ? transactions
    : transactions.filter(t => t.date.startsWith(monthFilter));

  const totalIncome = filtered.filter(t => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = filtered.filter(t => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);
  const netBalance = totalIncome - totalExpense;

  // Header Banner
  doc.setFillColor(0, 103, 192); // Primary Blue #0067C0
  doc.rect(0, 0, 210, 28, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Lumina Financial Report (PHP)', 14, 18);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Period: ${monthFilter === 'All' ? 'All Time' : monthFilter} | Generated: ${new Date().toLocaleDateString()}`, 120, 18);

  // Summary Metrics Section
  doc.setTextColor(26, 28, 28);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Financial Summary (Philippine Peso)', 14, 38);

  doc.setFillColor(243, 243, 243);
  doc.roundedRect(14, 42, 58, 22, 2, 2, 'F');
  doc.roundedRect(76, 42, 58, 22, 2, 2, 'F');
  doc.roundedRect(138, 42, 58, 22, 2, 2, 'F');

  doc.setFontSize(8);
  doc.setTextColor(113, 119, 131);
  doc.text('TOTAL INCOME', 18, 50);
  doc.text('TOTAL EXPENSES', 80, 50);
  doc.text('NET BALANCE', 142, 50);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 110, 6); // Green
  doc.text(`+${formatPHP(totalIncome)}`, 18, 58);

  doc.setTextColor(186, 26, 26); // Red
  doc.text(`-${formatPHP(totalExpense)}`, 80, 58);

  doc.setTextColor(netBalance >= 0 ? 0 : 186, netBalance >= 0 ? 110 : 26, netBalance >= 0 ? 6 : 26);
  doc.text(`${netBalance >= 0 ? '+' : ''}${formatPHP(netBalance)}`, 142, 58);

  // Table Section
  const tableData = filtered.map(t => [
    t.date,
    t.title,
    t.category,
    t.type,
    `${t.type === 'Income' ? '+' : '-'}${formatPHP(t.amount)}`,
    t.notes || '-'
  ]);

  doc.autoTable({
    startY: 72,
    head: [['Date', 'Description', 'Category', 'Type', 'Amount (PHP)', 'Notes']],
    body: tableData,
    headStyles: {
      fillColor: [0, 79, 150],
      textColor: [255, 255, 255],
      fontStyle: 'bold'
    },
    alternateRowStyles: {
      fillColor: [249, 249, 249]
    },
    styles: {
      fontSize: 8.5,
      cellPadding: 3
    },
    columnStyles: {
      4: { fontStyle: 'bold', halign: 'right' }
    }
  });

  doc.save(`Lumina_Report_PHP_${monthFilter || 'All'}.pdf`);
}
