import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Issue } from './store';
import { format } from 'date-fns';

export const generateReport = (issues: Issue[]) => {
  const doc = new jsPDF();
  const now = new Date();

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Pentest Issue Report', 14, 22);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${format(now, 'yyyy-MM-dd HH:mm')}`, 14, 30);
  
  // Summary
  const statusCounts = issues.reduce((acc, issue) => {
    acc[issue.status] = (acc[issue.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const summaryData = Object.entries(statusCounts).map(([status, count]) => [status, count]);
  
  doc.text('Executive Summary', 14, 40);
  
  autoTable(doc, {
    startY: 45,
    head: [['Status', 'Count']],
    body: summaryData,
    theme: 'grid',
    headStyles: { fillColor: [41, 128, 185] },
  });

  // Detailed Issues
  let yPos = (doc as any).lastAutoTable.finalY + 15;
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Detailed Findings', 14, yPos);
  yPos += 10;

  issues.forEach((issue, index) => {
    // Add page break if needed
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`${index + 1}. [${issue.displayId}] ${issue.category}`, 14, yPos);
    yPos += 7;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Status: ${issue.status}`, 14, yPos);
    yPos += 5;

    // Description
    doc.text('Description:', 14, yPos);
    yPos += 5;
    const splitDescription = doc.splitTextToSize(issue.description, 180);
    doc.text(splitDescription, 14, yPos);
    yPos += (splitDescription.length * 5) + 5;

    // Comments
    if (issue.comments) {
      if (yPos > 260) { doc.addPage(); yPos = 20; }
      doc.text('Comments:', 14, yPos);
      yPos += 5;
      const splitComments = doc.splitTextToSize(issue.comments, 180);
      doc.text(splitComments, 14, yPos);
      yPos += (splitComments.length * 5) + 5;
    }

    // Images
    if (issue.proofs && issue.proofs.length > 0) {
      issue.proofs.forEach((proof) => {
        if (yPos > 200) { doc.addPage(); yPos = 20; }
        try {
          // Assuming proof is base64 data url
          doc.addImage(proof, 'JPEG', 14, yPos, 100, 60); // Fixed size for simplicity
          yPos += 65;
        } catch (e) {
          console.error('Error adding image to PDF', e);
          doc.text('[Image Error]', 14, yPos);
          yPos += 10;
        }
      });
    }
    
    yPos += 10;
    
    // Separator
    doc.setDrawColor(200, 200, 200);
    doc.line(14, yPos, 196, yPos);
    yPos += 10;
  });

  // Save
  const filename = `report_${format(now, 'yyyy-MM-dd_HH:mm')}.pdf`;
  doc.save(filename);
};
