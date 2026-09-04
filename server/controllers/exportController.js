const ExcelJS = require('exceljs');
const Registration = require('../models/Registration');

exports.exportExcel = async (req, res) => {
  try {
    const { status = 'all' } = req.query;
    const query = {};
    if (status !== 'all') {
      if (!['pending', 'verified', 'rejected'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status filter' });
      }
      query.paymentStatus = status;
    }

    const registrations = await Registration.find(query).sort({ registeredAt: -1 });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Registrations');

    sheet.columns = [
      { header: 'Registration ID', key: 'registrationId', width: 18 },
      { header: 'Team Name', key: 'teamName', width: 20 },
      { header: 'Member Name', key: 'memberName', width: 20 },
      { header: 'Register Number', key: 'registerNumber', width: 16 },
      { header: 'Department', key: 'department', width: 14 },
      { header: 'Section', key: 'section', width: 10 },
      { header: 'Year', key: 'year', width: 10 },
      { header: 'Gender', key: 'gender', width: 10 },
      { header: 'Leader Name', key: 'leaderName', width: 20 },
      { header: 'Leader Email', key: 'leaderEmail', width: 24 },
      { header: 'Leader Phone', key: 'leaderPhone', width: 14 },
      { header: 'Transaction ID', key: 'transactionId', width: 18 },
      { header: 'Amount Paid', key: 'amountPaid', width: 12 },
      { header: 'Payment Status', key: 'paymentStatus', width: 14 },
      { header: 'Rejection Reason', key: 'rejectionReason', width: 24 },
      { header: 'Registered At', key: 'registeredAt', width: 20 },
      { header: 'Verified At', key: 'verifiedAt', width: 20 }
    ];
    sheet.getRow(1).font = { bold: true };

    registrations.forEach((reg) => {
      reg.members.forEach((member) => {
        sheet.addRow({
          registrationId: reg.registrationId,
          teamName: reg.teamName,
          memberName: member.name,
          registerNumber: member.registerNumber,
          department: member.department,
          section: member.section,
          year: member.year,
          gender: member.gender,
          leaderName: reg.leaderName,
          leaderEmail: reg.leaderEmail,
          leaderPhone: reg.leaderPhone,
          transactionId: reg.transactionId,
          amountPaid: reg.amountPaid,
          paymentStatus: reg.paymentStatus,
          rejectionReason: reg.rejectionReason || '',
          registeredAt: reg.registeredAt ? reg.registeredAt.toISOString() : '',
          verifiedAt: reg.verifiedAt ? reg.verifiedAt.toISOString() : ''
        });
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=registrations-${Date.now()}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Excel export error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};