import React from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const PDFExport = ({ transactions, summary, dateFilter }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const generatePDF = () => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(20);
    doc.text('Financial Report', 20, 20);

    // Date filter info
    doc.setFontSize(12);
    doc.text(`Report Period: ${dateFilter === 'all' ? 'All Time' : dateFilter}`, 20, 35);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 45);

    // Summary section
    if (summary) {
      doc.setFontSize(16);
      doc.text('Summary', 20, 65);

      doc.setFontSize(12);
      doc.text(`Total Income: ${formatCurrency(summary.totalIncome)}`, 20, 80);
      doc.text(`Total Expenses: ${formatCurrency(summary.totalExpenses)}`, 20, 90);
      doc.text(`Net Balance: ${formatCurrency(summary.balance)}`, 20, 100);
    }

    // Transactions table
    if (transactions && transactions.length > 0) {
      const tableData = transactions.map(transaction => [
        formatDate(transaction.date),
        transaction.type,
        transaction.category,
        transaction.description,
        formatCurrency(transaction.amount)
      ]);

      doc.autoTable({
        head: [['Date', 'Type', 'Category', 'Description', 'Amount']],
        body: tableData,
        startY: 120,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [59, 130, 246] }
      });
    }

    // Save the PDF
    doc.save(`financial-report-${dateFilter}-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <button
      onClick={generatePDF}
      className="btn-secondary flex items-center gap-2"
      title="Export to PDF"
    >
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      Export PDF
    </button>
  );
};

export default PDFExport;