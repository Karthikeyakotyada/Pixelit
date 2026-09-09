const mongoose = require('mongoose');
const ExcelJS = require('exceljs');
const Registration = require('../models/Registration');
const EventSettings = require('../models/EventSettings');

exports.exportExcel = async (req, res) => {
  try {
    const { status = 'all', eventId } = req.query;

    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ success: false, message: 'Event ID is required for export' });
    }

    const event = await EventSettings.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const query = { eventId: new mongoose.Types.ObjectId(eventId) };

    if (status !== 'all') {
      const upper = status.toUpperCase();
      if (['PENDING', 'VERIFIED', 'REJECTED'].includes(upper)) {
        query['payment.status'] = upper;
      }
    }

    const registrations = await Registration.find(query).sort({ registeredAt: -1 });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(`${event.eventName.slice(0, 25)} Registrations`);

    sheet.columns = [
      { header: 'Event Name', key: 'eventName', width: 22 },
      { header: 'Team Name', key: 'teamName', width: 20 },
      { header: 'Participant Name', key: 'participantName', width: 20 },
      { header: 'Register Number', key: 'registerNumber', width: 18 },
      { header: 'College Name', key: 'collegeName', width: 30 },
      { header: 'Department', key: 'department', width: 14 },
      { header: 'Section', key: 'section', width: 10 },
      { header: 'Year', key: 'year', width: 10 },
      { header: 'Gender', key: 'gender', width: 12 },
      { header: 'Residence Type', key: 'residenceType', width: 14 },
      { header: 'Leader Email', key: 'leaderEmail', width: 24 },
      { header: 'Leader Phone', key: 'leaderPhone', width: 14 },
      { header: 'Transaction ID (UTR)', key: 'transactionId', width: 20 },
      { header: 'Amount Paid (INR)', key: 'amountPaid', width: 16 },
      { header: 'Payment Status', key: 'paymentStatus', width: 14 },
      { header: 'Rejection Reason', key: 'rejectionReason', width: 26 },
      { header: 'Registered At', key: 'registeredAt', width: 20 }
    ];

    sheet.getRow(1).font = { bold: true };

    registrations.forEach((reg) => {
      // Leader row / participant row
      sheet.addRow({
        eventName: event.eventName,
        teamName: reg.teamName || 'Solo',
        participantName: `${reg.leaderName} (Leader)`,
        registerNumber: reg.registerNumber || 'N/A',
        collegeName: reg.collegeName || 'Kalasalingam Academy of Research and Education',
        department: reg.department || 'N/A',
        section: reg.section || 'N/A',
        year: reg.year || 'N/A',
        gender: reg.gender || 'Other',
        residenceType: reg.residenceType || 'Day Scholar',
        leaderEmail: reg.leaderEmail,
        leaderPhone: reg.leaderPhone,
        transactionId: reg.payment?.transactionId || '',
        amountPaid: reg.payment?.amountPaid || 0,
        paymentStatus: reg.payment?.status || 'PENDING',
        rejectionReason: reg.payment?.rejectionReason || '',
        registeredAt: reg.registeredAt ? reg.registeredAt.toISOString() : ''
      });

      if (reg.members && reg.members.length > 0) {
        reg.members.forEach((member) => {
          sheet.addRow({
            eventName: event.eventName,
            teamName: reg.teamName || '',
            participantName: member.name,
            registerNumber: member.registerNumber,
            collegeName: member.collegeName || reg.collegeName || 'Kalasalingam Academy of Research and Education',
            department: member.department,
            section: member.section || '',
            year: member.year,
            gender: member.gender || 'Other',
            residenceType: member.residenceType || 'Day Scholar',
            leaderEmail: reg.leaderEmail,
            leaderPhone: reg.leaderPhone,
            transactionId: reg.payment?.transactionId || '',
            amountPaid: reg.payment?.amountPaid || 0,
            paymentStatus: reg.payment?.status || 'PENDING',
            rejectionReason: reg.payment?.rejectionReason || '',
            registeredAt: reg.registeredAt ? reg.registeredAt.toISOString() : ''
          });
        });
      }
    });

    const safeFilename = `${event.eventName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_registrations_${Date.now()}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${safeFilename}`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Excel export error:', error);
    return res.status(500).json({ success: false, message: 'Failed to export registrations' });
  }
};