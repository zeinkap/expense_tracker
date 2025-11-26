import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';

export const exportToCSV = (expenses) => {
    const headers = ['Date', 'Category', 'Subcategory', 'Amount', 'Payment Method', 'Emotion', 'Note'];
    const data = expenses.map(exp => [
        format(new Date(exp.date), 'yyyy-MM-dd HH:mm'),
        exp.category,
        exp.subcategory || '-',
        exp.amount.toFixed(2),
        exp.paymentMethod || '-',
        exp.emotion || '-',
        `"${(exp.note || '').replace(/"/g, '""')}"` // Escape quotes
    ]);

    const csvContent = [
        headers.join(','),
        ...data.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `expenses_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const exportToPDF = (expenses) => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('Expense Report', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated on ${format(new Date(), 'MMM d, yyyy')}`, 14, 30);

    const tableColumn = ['Date', 'Category', 'Subcategory', 'Amount', 'Method', 'Emotion', 'Note'];
    const tableRows = expenses.map(exp => [
        format(new Date(exp.date), 'MMM d, HH:mm'),
        exp.category,
        exp.subcategory || '-',
        `$${exp.amount.toFixed(2)}`,
        exp.paymentMethod || '-',
        exp.emotion || '-',
        exp.note || '-'
    ]);

    autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 40,
        theme: 'grid',
        headStyles: { fillColor: [30, 30, 46] }, // Matches app theme roughly
    });

    doc.save(`expenses_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
};
